package com.clinica.saas.controller;

import com.clinica.saas.dto.AppointmentDTO;
import com.clinica.saas.service.AppointmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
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
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
@Tag(name = "Agendamentos")
public class AppointmentController {

    private final AppointmentService appointmentService;

    @GetMapping
    @Operation(
        summary = "Listar agendamentos por data",
        description = "Retorna todos os agendamentos da clínica em uma data específica, ordenados por horário.",
        parameters = @Parameter(name = "date", description = "Data no formato `yyyy-MM-dd`", example = "2024-11-20", required = true)
    )
    public List<AppointmentDTO.Response> listByDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return appointmentService.listByDate(date);
    }

    @GetMapping("/range")
    @Operation(
        summary = "Listar agendamentos por período",
        description = "Retorna agendamentos em um intervalo de datas. Útil para visão semanal ou mensal."
    )
    public List<AppointmentDTO.Response> listByRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            @Parameter(description = "Data inicial `yyyy-MM-dd`", example = "2024-11-01") LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            @Parameter(description = "Data final `yyyy-MM-dd`", example = "2024-11-30") LocalDate end) {
        return appointmentService.listByDateRange(start, end);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar agendamento por ID")
    public AppointmentDTO.Response getById(@PathVariable UUID id) {
        return appointmentService.getById(id);
    }

    @PostMapping
    @Operation(
        summary = "Criar agendamento (painel interno)",
        description = """
            Cria um novo agendamento pelo painel da clínica.
            Para agendamentos feitos pelo paciente online, use o endpoint público `/api/public/{slug}/book`.
            
            O sistema valida automaticamente conflitos de horário antes de salvar.
            """,
        responses = {
            @ApiResponse(responseCode = "201", description = "Agendamento criado"),
            @ApiResponse(responseCode = "409", description = "Conflito de horário — profissional já tem consulta neste período")
        }
    )
    public ResponseEntity<AppointmentDTO.Response> create(
            @Valid @RequestBody AppointmentDTO.Request req) {
        return ResponseEntity.status(201).body(appointmentService.create(req));
    }

    @PatchMapping("/{id}/status")
    @Operation(
        summary = "Atualizar status do agendamento",
        description = """
            Atualiza o status de um agendamento.
            
            **Fluxo padrão:** `SCHEDULED` → `CONFIRMED` → `COMPLETED`
            
            **Valores aceitos em `status`:**
            - `SCHEDULED` — agendado (padrão ao criar)
            - `CONFIRMED` — confirmado pela recepção
            - `COMPLETED` — consulta realizada
            - `CANCELLED` — cancelado (informe `reason`)
            - `NO_SHOW` — paciente não compareceu
            """
    )
    public AppointmentDTO.Response updateStatus(
            @PathVariable UUID id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                description = "Status e motivo (motivo obrigatório apenas para CANCELLED)",
                content = @io.swagger.v3.oas.annotations.media.Content(
                    examples = @io.swagger.v3.oas.annotations.media.ExampleObject(value = """
                        {
                          "status": "CONFIRMED",
                          "reason": "Opcional — informar somente ao cancelar"
                        }
                        """)
                )
            )
            @RequestBody Map<String, String> body) {
        return appointmentService.updateStatus(id, body.get("status"), body.get("reason"));
    }

    @DeleteMapping("/{id}")
    @Operation(
        summary = "Cancelar agendamento",
        description = "Cancela o agendamento. Informe o motivo no corpo da requisição (opcional).",
        responses = {
            @ApiResponse(responseCode = "204", description = "Cancelado com sucesso"),
            @ApiResponse(responseCode = "404", description = "Agendamento não encontrado")
        }
    )
    public ResponseEntity<Void> cancel(
            @PathVariable UUID id,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.get("reason") : null;
        appointmentService.cancel(id, reason);
        return ResponseEntity.noContent().build();
    }
}
