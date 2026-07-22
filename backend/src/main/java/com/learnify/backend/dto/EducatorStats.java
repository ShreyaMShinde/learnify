package com.learnify.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.util.List;

@Data
@AllArgsConstructor
public class EducatorStats {
    private Double totalEarnings;
    private Long totalCourses;
    private Long totalStudentsEnrolled;
    private List<ChartDataPoint> monthlyStats;

    @Data
    @AllArgsConstructor
    public static class ChartDataPoint {
        private String month;
        private Double earnings;
        private Long enrollments;
    }
}
