package com.clinica.saas.dto;

import lombok.*;
import java.time.LocalTime;

public class SlotDTO {

    @Data @Builder public static class Response {
        LocalTime startTime;
        LocalTime endTime;
        boolean available;
    }
}
