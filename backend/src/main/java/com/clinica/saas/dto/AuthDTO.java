package com.clinica.saas.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.util.UUID;

public class AuthDTO {

    @Data public static class RegisterRequest {
        @NotBlank String clinicName;
        @NotBlank String clinicSlug;
        String specialty;
        @NotBlank @Email String email;
        @NotBlank @Size(min = 6) String password;
        @NotBlank String adminName;
        String phone;
    }

    @Data public static class LoginRequest {
        @NotBlank String clinicSlug;
        @NotBlank @Email String email;
        @NotBlank String password;
    }

    @Data @Builder public static class AuthResponse {
        String token;
        String name;
        String email;
        String role;
        UUID clinicId;
        String clinicName;
        String clinicSlug;
    }
}
