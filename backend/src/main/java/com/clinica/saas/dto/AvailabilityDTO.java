package com.clinica.saas.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.UUID;

public class AvailabilityDTO {

    @Data public static class Request {
        @NotNull DayOfWeek dayOfWeek;
        @NotNull LocalTime startTime;
        @NotNull LocalTime endTime;
    }

    @Data @Builder public static class Response {
        UUID id;
        DayOfWeek dayOfWeek;
        LocalTime startTime;
        LocalTime endTime;
    }
}
