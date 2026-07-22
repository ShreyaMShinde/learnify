package com.learnify.backend.repository;

import com.learnify.backend.model.Course;
import com.learnify.backend.model.Lecture;
import com.learnify.backend.model.LectureProgress;
import com.learnify.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface LectureProgressRepository extends JpaRepository<LectureProgress, Long> {
    Optional<LectureProgress> findByStudentAndLecture(User student, Lecture lecture);

    @Query("SELECT lp FROM LectureProgress lp WHERE lp.student = :student AND lp.lecture.chapter.course = :course")
    List<LectureProgress> findByStudentAndCourse(@Param("student") User student, @Param("course") Course course);

    @Query("SELECT COUNT(lp) FROM LectureProgress lp WHERE lp.student = :student AND lp.lecture.chapter.course = :course AND lp.isCompleted = true")
    long countCompletedLecturesInCourse(@Param("student") User student, @Param("course") Course course);
}
