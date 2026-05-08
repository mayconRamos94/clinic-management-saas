package com.clinica.saas.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@SecurityRequirements
@Tag(name = "Health")
public class HealthController {

    @GetMapping("/health")
    @Operation(summary = "Health check", description = "Verifica se a aplicação está no ar. Usado pelo Railway/Render para monitoramento.")
    public Map<String, Object> health() {
        return Map.of(
            "status", "ok",
            "timestamp", LocalDateTime.now().toString(),
            "service", "Clinica SaaS API"
        );
    }
}
