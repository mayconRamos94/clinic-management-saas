package com.clinica.saas.controller;

import com.clinica.saas.dto.AvailabilityDTO;
import com.clinica.saas.dto.ProfessionalDTO;
import com.clinica.saas.dto.SlotDTO;
import com.clinica.saas.service.ProfessionalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/professionals")
@RequiredArgsConstructor
@Tag(name = "Profissionais")
public class ProfessionalController {

    private final ProfessionalService professionalService;

    @GetMapping
    @Operation(summary = "Listar profissionais da clínica",
        description = "Retorna todos os profissionais ativos com suas disponibilidades semanais configuradas.")
    public List<ProfessionalDTO.Response> list() {
        return professionalService.listAll();
    }

    @PostMapping
    @Operation(
        summary = "Cadastrar profissional",
        responses = @ApiResponse(responseCode = "201", description = "Profissional cadastrado")
    )
    public ResponseEntity<ProfessionalDTO.Response> create(@Valid @RequestBody ProfessionalDTO.Request req) {
        return ResponseEntity.status(201).body(professionalService.create(req));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar dados do profissional")
    public ProfessionalDTO.Response update(@PathVariable UUID id, @Valid @RequestBody ProfessionalDTO.Request req) {
        return professionalService.update(id, req);
    }

    @PutMapping("/{id}/availability")
    @Operation(
        summary = "Configurar disponibilidade semanal",
        description = """
            Define os blocos de horário disponíveis do profissional por dia da semana.
            Substitui completamente a configuração anterior.
            
            `dayOfWeek` aceita: `MONDAY`, `TUESDAY`, `WEDNESDAY`, `THURSDAY`, `FRIDAY`, `SATURDAY`, `SUNDAY`
            """,
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                [
                  { "dayOfWeek": "MONDAY",    "startTime": "08:00", "endTime": "12:00" },
                  { "dayOfWeek": "MONDAY",    "startTime": "14:00", "endTime": "18:00" },
                  { "dayOfWeek": "WEDNESDAY", "startTime": "08:00", "endTime": "17:00" },
                  { "dayOfWeek": "FRIDAY",    "startTime": "09:00", "endTime": "17:00" }
                ]
                """))
        )
    )
    public List<AvailabilityDTO.Response> setAvailability(
            @PathVariable UUID id,
            @RequestBody List<AvailabilityDTO.Request> slots) {
        return professionalService.setAvailability(id, slots);
    }

    @GetMapping("/{id}/slots")
    @Operation(
        summary = "Slots disponíveis do profissional (uso interno)",
        description = "Versão autenticada do endpoint de slots. Útil para o painel ao criar um novo agendamento."
    )
    public List<SlotDTO.Response> getSlots(
            @PathVariable UUID id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(defaultValue = "60") int duration) {
        return professionalService.getSlots(id, date, duration);
    }
}
