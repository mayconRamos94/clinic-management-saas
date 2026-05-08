package com.clinica.saas.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.util.List;
import java.util.UUID;

public class ProfessionalDTO {

    @Data public static class Request {
        @NotBlank String name;
        String title;
        String specialty;
        String bio;
        String registerNumber;
        String calendarColor;
    }

    @Data @Builder public static class Response {
        UUID id;
        String name;
        String title;
        String specialty;
        String bio;
        String registerNumber;
        String calendarColor;
        boolean active;
        List<AvailabilityDTO.Response> availabilities;
    }
}
