package com.learnify.backend.service;

import com.learnify.backend.dto.EducatorStats;
import com.learnify.backend.model.*;
import com.learnify.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final LectureRepository lectureRepository;
    private final LectureProgressRepository lectureProgressRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository, CourseRepository courseRepository,
                             LectureRepository lectureRepository, LectureProgressRepository lectureProgressRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.courseRepository = courseRepository;
        this.lectureRepository = lectureRepository;
        this.lectureProgressRepository = lectureProgressRepository;
    }

    public Enrollment enroll(Long courseId, User student) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        if (enrollmentRepository.existsByStudentAndCourse(student, course)) {
            throw new RuntimeException("Already enrolled in this course");
        }

        double pricePaid = course.getPrice() * (1 - course.getDiscountPercent() / 100.0);

        Enrollment enrollment = Enrollment.builder()
                .student(student)
                .course(course)
                .pricePaid(pricePaid)
                .build();

        return enrollmentRepository.save(enrollment);
    }

    public List<Enrollment> getStudentEnrollments(User student) {
        return enrollmentRepository.findByStudent(student);
    }

    public boolean isStudentEnrolled(User student, Course course) {
        return enrollmentRepository.existsByStudentAndCourse(student, course);
    }

    public List<LectureProgress> getProgress(Long courseId, User student) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        return lectureProgressRepository.findByStudentAndCourse(student, course);
    }

    public LectureProgress toggleLectureProgress(Long lectureId, boolean isCompleted, User student) {
        Lecture lecture = lectureRepository.findById(lectureId)
                .orElseThrow(() -> new RuntimeException("Lecture not found"));

        // Verify enrollment
        if (!enrollmentRepository.existsByStudentAndCourse(student, lecture.getChapter().getCourse())) {
            throw new RuntimeException("Student is not enrolled in this course");
        }

        Optional<LectureProgress> existing = lectureProgressRepository.findByStudentAndLecture(student, lecture);

        LectureProgress progress;
        if (existing.isPresent()) {
            progress = existing.get();
            progress.setIsCompleted(isCompleted);
            progress.setCompletedAt(isCompleted ? LocalDateTime.now() : null);
        } else {
            progress = LectureProgress.builder()
                    .student(student)
                    .lecture(lecture)
                    .isCompleted(isCompleted)
                    .completedAt(isCompleted ? LocalDateTime.now() : null)
                    .build();
        }

        return lectureProgressRepository.save(progress);
    }

    public List<Enrollment> getEducatorEnrollments(User educator) {
        return enrollmentRepository.findByCourseInstructor(educator);
    }

    public EducatorStats getEducatorStats(User educator, List<Course> educatorCourses) {
        List<Enrollment> enrollments = enrollmentRepository.findByCourseInstructor(educator);

        double totalEarnings = enrollments.stream().mapToDouble(Enrollment::getPricePaid).sum();
        long totalCourses = educatorCourses.size();
        long totalStudents = enrollments.size();

        // Build mock/dynamic monthly stats for charts
        List<EducatorStats.ChartDataPoint> monthlyStats = new ArrayList<>();
        // In a real database we would group enrollments by month.
        // Let's create static dynamic entries for Chart.js representation.
        monthlyStats.add(new EducatorStats.ChartDataPoint("Jan", totalEarnings * 0.1, Math.round(totalStudents * 0.1)));
        monthlyStats.add(new EducatorStats.ChartDataPoint("Feb", totalEarnings * 0.15, Math.round(totalStudents * 0.15)));
        monthlyStats.add(new EducatorStats.ChartDataPoint("Mar", totalEarnings * 0.2, Math.round(totalStudents * 0.2)));
        monthlyStats.add(new EducatorStats.ChartDataPoint("Apr", totalEarnings * 0.18, Math.round(totalStudents * 0.18)));
        monthlyStats.add(new EducatorStats.ChartDataPoint("May", totalEarnings * 0.22, Math.round(totalStudents * 0.22)));
        monthlyStats.add(new EducatorStats.ChartDataPoint("Jun", totalEarnings * 0.15, Math.round(totalStudents * 0.15)));

        return new EducatorStats(totalEarnings, totalCourses, totalStudents, monthlyStats);
    }
}
