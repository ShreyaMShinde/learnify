package com.learnify.backend.service;

import com.learnify.backend.model.*;
import com.learnify.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class CourseService {

    private final CourseRepository courseRepository;
    private final ChapterRepository chapterRepository;
    private final LectureRepository lectureRepository;

    public CourseService(CourseRepository courseRepository, ChapterRepository chapterRepository,
                         LectureRepository lectureRepository) {
        this.courseRepository = courseRepository;
        this.chapterRepository = chapterRepository;
        this.lectureRepository = lectureRepository;
    }

    public List<Course> getPublishedCourses(String query) {
        if (query != null && !query.trim().isEmpty()) {
            return courseRepository.searchPublishedCourses(query.trim());
        }
        return courseRepository.findByIsPublishedTrue();
    }

    public Course getCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + id));
    }

    public List<Course> getCoursesByInstructor(User instructor) {
        return courseRepository.findByInstructor(instructor);
    }

    public Course createCourse(Course course, User instructor) {
        course.setInstructor(instructor);
        return courseRepository.save(course);
    }

    public Course updateCourse(Long id, Course courseDetails, User instructor) {
        Course course = getCourseById(id);
        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new RuntimeException("Unauthorized: You are not the instructor of this course");
        }

        course.setTitle(courseDetails.getTitle());
        course.setDescription(courseDetails.getDescription());
        course.setPrice(courseDetails.getPrice());
        course.setDiscountPercent(courseDetails.getDiscountPercent());
        if (courseDetails.getThumbnailUrl() != null) {
            course.setThumbnailUrl(courseDetails.getThumbnailUrl());
        }
        course.setIsPublished(courseDetails.getIsPublished());

        return courseRepository.save(course);
    }

    public void deleteCourse(Long id, User instructor) {
        Course course = getCourseById(id);
        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new RuntimeException("Unauthorized: You are not the instructor of this course");
        }
        courseRepository.delete(course);
    }

    public Chapter addChapter(Long courseId, Chapter chapter, User instructor) {
        Course course = getCourseById(courseId);
        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        chapter.setCourse(course);
        return chapterRepository.save(chapter);
    }

    public Lecture addLecture(Long chapterId, Lecture lecture, User instructor) {
        Chapter chapter = chapterRepository.findById(chapterId)
                .orElseThrow(() -> new RuntimeException("Chapter not found"));
        if (!chapter.getCourse().getInstructor().getId().equals(instructor.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        lecture.setChapter(chapter);
        return lectureRepository.save(lecture);
    }
}
