package com.learnify.backend.controller;

import com.learnify.backend.dto.EducatorStats;
import com.learnify.backend.model.*;
import com.learnify.backend.service.AuthService;
import com.learnify.backend.service.CourseService;
import com.learnify.backend.service.EnrollmentService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/educator")
@PreAuthorize("hasRole('EDUCATOR')")
public class EducatorController {

    private final CourseService courseService;
    private final EnrollmentService enrollmentService;
    private final AuthService authService;

    @Value("${learnify.upload.dir:./uploads}")
    private String uploadDir;

    public EducatorController(CourseService courseService, EnrollmentService enrollmentService, AuthService authService) {
        this.courseService = courseService;
        this.enrollmentService = enrollmentService;
        this.authService = authService;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return authService.getUserByEmail(email);
    }

    @GetMapping("/courses")
    public ResponseEntity<List<Course>> getMyCourses() {
        User educator = getCurrentUser();
        return ResponseEntity.ok(courseService.getCoursesByInstructor(educator));
    }

    @PostMapping("/courses")
    public ResponseEntity<Course> createCourse(@RequestBody Course course) {
        User educator = getCurrentUser();
        return ResponseEntity.ok(courseService.createCourse(course, educator));
    }

    @PutMapping("/courses/{id}")
    public ResponseEntity<Course> updateCourse(@PathVariable("id") Long id, @RequestBody Course course) {
        User educator = getCurrentUser();
        return ResponseEntity.ok(courseService.updateCourse(id, course, educator));
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable("id") Long id) {
        User educator = getCurrentUser();
        courseService.deleteCourse(id, educator);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/courses/{courseId}/chapters")
    public ResponseEntity<Chapter> addChapter(@PathVariable("courseId") Long courseId, @RequestBody Chapter chapter) {
        User educator = getCurrentUser();
        return ResponseEntity.ok(courseService.addChapter(courseId, chapter, educator));
    }

    @PostMapping("/chapters/{chapterId}/lectures")
    public ResponseEntity<Lecture> addLecture(@PathVariable("chapterId") Long chapterId, @RequestBody Lecture lecture) {
        User educator = getCurrentUser();
        return ResponseEntity.ok(courseService.addLecture(chapterId, lecture, educator));
    }

    @GetMapping("/students")
    public ResponseEntity<List<Enrollment>> getMyStudents() {
        User educator = getCurrentUser();
        return ResponseEntity.ok(enrollmentService.getEducatorEnrollments(educator));
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<EducatorStats> getDashboardStats() {
        User educator = getCurrentUser();
        List<Course> courses = courseService.getCoursesByInstructor(educator);
        return ResponseEntity.ok(enrollmentService.getEducatorStats(educator, courses));
    }

    @PostMapping("/upload")
    public ResponseEntity<String> uploadFile(@RequestParam("file") MultipartFile file) {
        try {
            File uploadFolder = new File(uploadDir);
            if (!uploadFolder.exists()) {
                uploadFolder.mkdirs();
            }

            String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            Path filePath = Paths.get(uploadDir).resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            String fileUrl = "http://localhost:8080/uploads/" + filename;
            return ResponseEntity.ok(fileUrl);
        } catch (IOException e) {
            throw new RuntimeException("Could not upload file: " + e.getMessage());
        }
    }
}
