package com.clinica.saas.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.util.UUID;

public class ServiceDTO {

    @Data public static class Request {
        @NotBlank String name;
        String description;
        @NotNull @Min(5) Integer durationMinutes;
        BigDecimal price;
    }

    @Data @Builder public static class Response {
        UUID id;
        String name;
        String description;
        Integer durationMinutes;
        BigDecimal price;
        boolean active;
    }
}
