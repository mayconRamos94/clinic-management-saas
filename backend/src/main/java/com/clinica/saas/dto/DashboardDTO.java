package com.clinica.saas.dto;

import lombok.*;
import java.util.List;

public class DashboardDTO {

    @Data @Builder public static class Response {
        long todayAppointments;
        long scheduledTotal;
        long totalPatients;
        List<AppointmentDTO.Response> todaySchedule;
        List<AppointmentDTO.Response> upcomingAppointments;
    }
}
