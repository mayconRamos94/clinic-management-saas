package com.clinica.saas.controller;

import com.clinica.saas.dto.*;
import com.clinica.saas.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

// ── PATIENTS ─────────────────────────────────────

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
@Tag(name = "Pacientes")
class PatientController {

    private final PatientService patientService;

    @GetMapping
    @Operation(
        summary = "Listar pacientes",
        description = "Retorna os pacientes da clínica. Use `search` para filtrar por nome ou telefone.",
        parameters = @Parameter(name = "search", description = "Busca por nome ou telefone", example = "Maria")
    )
    public List<PatientDTO.Response> list(@RequestParam(required = false) String search) {
        return patientService.listAll(search);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar paciente por ID")
    public PatientDTO.Response getById(@PathVariable UUID id) {
        return patientService.getById(id);
    }

    @PostMapping
    @Operation(summary = "Cadastrar paciente",
        description = "Pacientes também são criados automaticamente ao agendar via link público.")
    public ResponseEntity<PatientDTO.Response> create(@Valid @RequestBody PatientDTO.Request req) {
        return ResponseEntity.status(201).body(patientService.create(req));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar paciente")
    public PatientDTO.Response update(@PathVariable UUID id, @Valid @RequestBody PatientDTO.Request req) {
        return patientService.update(id, req);
    }
}

// ── SERVICES ─────────────────────────────────────

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
@Tag(name = "Serviços")
class ServiceController {

    private final ServiceCatalogService serviceCatalogService;

    @GetMapping
    @Operation(summary = "Listar serviços ativos",
        description = "Retorna o catálogo de serviços da clínica com preço e duração em minutos.")
    public List<ServiceDTO.Response> list() {
        return serviceCatalogService.listAll();
    }

    @PostMapping
    @Operation(summary = "Criar serviço")
    public ResponseEntity<ServiceDTO.Response> create(@Valid @RequestBody ServiceDTO.Request req) {
        return ResponseEntity.status(201).body(serviceCatalogService.create(req));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar serviço")
    public ServiceDTO.Response update(@PathVariable UUID id, @Valid @RequestBody ServiceDTO.Request req) {
        return serviceCatalogService.update(id, req);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Desativar serviço",
        description = "Desativa o serviço — ele não aparece mais para agendamento, mas os históricos são preservados.")
    public ResponseEntity<Void> deactivate(@PathVariable UUID id) {
        serviceCatalogService.deactivate(id);
        return ResponseEntity.noContent().build();
    }
}

// ── DASHBOARD ─────────────────────────────────────

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard")
class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    @Operation(
        summary = "Resumo da clínica",
        description = """
            Retorna estatísticas e a agenda do dia:
            - Total de consultas hoje
            - Total agendadas (futuras)
            - Total de pacientes cadastrados
            - Lista de consultas de hoje com status e horário
            - Próximos agendamentos (até 10)
            """
    )
    public DashboardDTO.Response getDashboard() {
        return dashboardService.getDashboard();
    }
}

// ── CLINIC ────────────────────────────────────────

@RestController
@RequestMapping("/api/clinic")
@RequiredArgsConstructor
@Tag(name = "Clínica")
class ClinicController {

    private final ClinicService clinicService;

    @GetMapping
    @Operation(summary = "Dados da clínica logada",
        description = "Retorna nome, slug, especialidade, telefone e endereço da clínica do token atual.")
    public ClinicDTO.Response getMyClinic() {
        return clinicService.get();
    }

    @PatchMapping
    @Operation(
        summary = "Atualizar dados da clínica",
        description = "Atualiza parcialmente os dados da clínica. Apenas os campos enviados são atualizados."
    )
    public ClinicDTO.Response update(@RequestBody ClinicDTO.UpdateRequest req) {
        return clinicService.patch(req);
    }
}
