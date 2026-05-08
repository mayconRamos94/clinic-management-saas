package com.clinica.saas.controller;

import com.clinica.saas.domain.Clinic;
import com.clinica.saas.dto.*;
import com.clinica.saas.exception.BusinessException;
import com.clinica.saas.repository.ClinicRepository;
import com.clinica.saas.repository.ProfessionalRepository;
import com.clinica.saas.repository.ServiceRepository;
import com.clinica.saas.service.AppointmentService;
import com.clinica.saas.service.SlotService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/public/{slug}")
@RequiredArgsConstructor
@SecurityRequirements  // todos os endpoints desta controller são públicos
@Tag(name = "Público — Agendamento Online")
public class PublicController {

    private final ClinicRepository clinicRepo;
    private final ProfessionalRepository professionalRepo;
    private final ServiceRepository serviceRepo;
    private final SlotService slotService;
    private final AppointmentService appointmentService;

    @GetMapping
    @Operation(
        summary = "Informações públicas da clínica",
        description = "Retorna nome, especialidade, telefone e endereço. Usado no cabeçalho da página pública de agendamento.",
        parameters = @Parameter(name = "slug", description = "Identificador único da clínica", example = "clinica-bem-estar"),
        responses = @ApiResponse(responseCode = "200", content = @Content(
            examples = @ExampleObject(value = """
                {
                  "id": "550e8400-e29b-41d4-a716-446655440000",
                  "name": "Clínica Psicologia Bem-Estar",
                  "specialty": "Psicologia",
                  "phone": "(11) 3456-7890",
                  "address": "Rua Augusta, 876 — Consolação, São Paulo/SP"
                }
                """)
        ))
    )
    public Map<String, Object> getClinicInfo(@PathVariable String slug) {
        var clinic = resolveClinic(slug);
        return Map.of(
                "id", clinic.getId(),
                "name", clinic.getName(),
                "specialty", clinic.getSpecialty() != null ? clinic.getSpecialty() : "",
                "phone", clinic.getPhone() != null ? clinic.getPhone() : "",
                "address", clinic.getAddress() != null ? clinic.getAddress() : ""
        );
    }

    @GetMapping("/professionals")
    @Operation(
        summary = "Listar profissionais disponíveis",
        description = "Retorna os profissionais ativos da clínica para o paciente escolher com quem quer consultar."
    )
    public List<ProfessionalDTO.Response> getProfessionals(@PathVariable String slug) {
        var clinic = resolveClinic(slug);
        return professionalRepo.findByClinicIdAndActiveTrue(clinic.getId())
                .stream()
                .map(p -> ProfessionalDTO.Response.builder()
                        .id(p.getId())
                        .name(p.getName())
                        .title(p.getTitle())
                        .specialty(p.getSpecialty())
                        .bio(p.getBio())
                        .calendarColor(p.getCalendarColor())
                        .build())
                .toList();
    }

    @GetMapping("/services")
    @Operation(
        summary = "Listar serviços da clínica",
        description = "Retorna o catálogo de serviços com nome, duração e preço para o paciente escolher."
    )
    public List<ServiceDTO.Response> getServices(@PathVariable String slug) {
        var clinic = resolveClinic(slug);
        return serviceRepo.findByClinicIdAndActiveTrue(clinic.getId())
                .stream()
                .map(s -> ServiceDTO.Response.builder()
                        .id(s.getId())
                        .name(s.getName())
                        .description(s.getDescription())
                        .durationMinutes(s.getDurationMinutes())
                        .price(s.getPrice())
                        .build())
                .toList();
    }

    @GetMapping("/slots")
    @Operation(
        summary = "Consultar horários disponíveis",
        description = """
            Retorna os horários disponíveis para um profissional em uma data específica.
            
            O algoritmo:
            1. Busca os blocos de disponibilidade semanal do profissional
            2. Divide em fatias de `duration` minutos
            3. Remove slots com conflito (agendamentos existentes)
            4. Marca como indisponível qualquer slot com menos de 1h de antecedência (se for hoje)
            
            Use `available: true` para exibir apenas os horários livres ao paciente.
            """,
        parameters = {
            @Parameter(name = "professionalId", description = "UUID do profissional", required = true,
                example = "550e8400-e29b-41d4-a716-446655440001"),
            @Parameter(name = "date", description = "Data no formato `yyyy-MM-dd`", required = true,
                example = "2024-11-20"),
            @Parameter(name = "duration", description = "Duração do serviço em minutos (padrão: 60)",
                example = "50")
        }
    )
    public List<SlotDTO.Response> getSlots(
            @PathVariable String slug,
            @RequestParam UUID professionalId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(defaultValue = "60") int duration) {

        var clinic = resolveClinic(slug);
        professionalRepo.findByIdAndClinicId(professionalId, clinic.getId())
                .orElseThrow(() -> new BusinessException("Profissional não encontrado"));
        return slotService.getSlots(professionalId, date, duration);
    }

    @PostMapping("/book")
    @Operation(
        summary = "Agendar consulta (paciente)",
        description = """
            Cria um agendamento pelo paciente, sem necessidade de conta ou login.
            
            **Fluxo completo do paciente:**
            1. Escolhe o profissional → `GET /professionals`
            2. Escolhe o serviço → `GET /services`
            3. Escolhe a data e horário → `GET /slots`
            4. Confirma os dados e agenda → `POST /book`
            
            Se o telefone já existir no cadastro, o sistema reutiliza o paciente existente.
            O sistema valida conflito de horário antes de confirmar.
            """,
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "professionalId": "550e8400-e29b-41d4-a716-446655440001",
                  "serviceId": "550e8400-e29b-41d4-a716-446655440002",
                  "appointmentDate": "2024-11-20",
                  "startTime": "10:00",
                  "patientName": "Maria Silva",
                  "patientPhone": "11999998888",
                  "patientEmail": "maria@email.com",
                  "notes": "Primeira consulta"
                }
                """))
        ),
        responses = {
            @ApiResponse(responseCode = "201", description = "Agendamento confirmado"),
            @ApiResponse(responseCode = "404", description = "Clínica, profissional ou serviço não encontrado"),
            @ApiResponse(responseCode = "409", description = "Horário indisponível — conflito com outro agendamento")
        }
    )
    public ResponseEntity<AppointmentDTO.Response> book(
            @PathVariable String slug,
            @Valid @RequestBody AppointmentDTO.PublicRequest req) {

        var clinic = resolveClinic(slug);
        var appt = appointmentService.createPublic(clinic.getId(), req);
        return ResponseEntity.status(201).body(appt);
    }

    private Clinic resolveClinic(String slug) {
        return clinicRepo.findBySlug(slug)
                .orElseThrow(() -> new BusinessException("Clínica não encontrada: " + slug));
    }
}
