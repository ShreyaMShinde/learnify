package com.learnify.backend.controller;

import com.learnify.backend.model.*;
import com.learnify.backend.service.AuthService;
import com.learnify.backend.service.EnrollmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    private final EnrollmentService enrollmentService;
    private final AuthService authService;

    public StudentController(EnrollmentService enrollmentService, AuthService authService) {
        this.enrollmentService = enrollmentService;
        this.authService = authService;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return authService.getUserByEmail(email);
    }

    @PostMapping("/courses/{courseId}/enroll")
    public ResponseEntity<Enrollment> enroll(@PathVariable("courseId") Long courseId) {
        User student = getCurrentUser();
        return ResponseEntity.ok(enrollmentService.enroll(courseId, student));
    }

    @GetMapping("/enrollments")
    public ResponseEntity<List<Enrollment>> getEnrollments() {
        User student = getCurrentUser();
        return ResponseEntity.ok(enrollmentService.getStudentEnrollments(student));
    }

    @GetMapping("/courses/{courseId}/progress")
    public ResponseEntity<List<LectureProgress>> getProgress(@PathVariable("courseId") Long courseId) {
        User student = getCurrentUser();
        return ResponseEntity.ok(enrollmentService.getProgress(courseId, student));
    }

    @PostMapping("/lectures/{lectureId}/complete")
    public ResponseEntity<LectureProgress> toggleLectureProgress(
            @PathVariable("lectureId") Long lectureId,
            @RequestParam("isCompleted") boolean isCompleted) {
        User student = getCurrentUser();
        return ResponseEntity.ok(enrollmentService.toggleLectureProgress(lectureId, isCompleted, student));
    }
}
