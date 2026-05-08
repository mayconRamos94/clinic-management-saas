package com.clinica.saas.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.util.UUID;

public class PatientDTO {

    @Data public static class Request {
        @NotBlank String name;
        @NotBlank String phone;
        String email;
        String cpf;
        LocalDate birthDate;
        String notes;
    }

    @Data @Builder public static class Response {
        UUID id;
        String name;
        String phone;
        String email;
        String cpf;
        LocalDate birthDate;
        String notes;
    }
}
