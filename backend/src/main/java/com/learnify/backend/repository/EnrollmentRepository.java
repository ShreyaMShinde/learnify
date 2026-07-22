package com.learnify.backend.repository;

import com.learnify.backend.model.Course;
import com.learnify.backend.model.Enrollment;
import com.learnify.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByStudent(User student);
    Optional<Enrollment> findByStudentAndCourse(User student, Course course);
    boolean existsByStudentAndCourse(User student, Course course);
    List<Enrollment> findByCourseInstructor(User instructor);
    long countByCourseInstructor(User instructor);
}
