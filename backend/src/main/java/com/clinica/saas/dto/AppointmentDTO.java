package com.clinica.saas.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public class AppointmentDTO {

    @Data public static class Request {
        @NotNull UUID professionalId;
        @NotNull UUID patientId;
        UUID serviceId;
        @NotNull LocalDate appointmentDate;
        @NotNull LocalTime startTime;
        String notes;
    }

    @Data @Builder public static class Response {
        UUID id;
        String patientName;
        String patientPhone;
        String professionalName;
        String serviceName;
        Integer durationMinutes;
        LocalDate appointmentDate;
        LocalTime startTime;
        LocalTime endTime;
        String status;
        String source;
        String notes;
    }

    @Data public static class PublicRequest {
        @NotNull UUID professionalId;
        @NotNull UUID serviceId;
        @NotNull LocalDate appointmentDate;
        @NotNull LocalTime startTime;
        @NotBlank String patientName;
        @NotBlank String patientPhone;
        String patientEmail;
        String notes;
    }
}
