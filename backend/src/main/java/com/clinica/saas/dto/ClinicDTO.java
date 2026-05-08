package com.clinica.saas.dto;

import lombok.*;
import java.util.UUID;

public class ClinicDTO {

    @Data public static class Response {
        UUID id;
        String name;
        String slug;
        String specialty;
        String phone;
        String email;
        String address;
    }

    @Data public static class UpdateRequest {
        String name;
        String specialty;
        String phone;
        String address;
    }
}
