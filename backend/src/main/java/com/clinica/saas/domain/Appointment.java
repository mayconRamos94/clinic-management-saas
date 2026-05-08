package com.clinica.saas.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "appointments", indexes = {
    @Index(columnList = "clinic_id, appointment_date"),
    @Index(columnList = "professional_id, appointment_date"),
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // ── TENANT ──
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "clinic_id", nullable = false)
    private Clinic clinic;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "professional_id", nullable = false)
    private Professional professional;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id")
    private Service service;

    @Column(nullable = false)
    private LocalDate appointmentDate;

    @Column(nullable = false)
    private LocalTime startTime;

    @Column(nullable = false)
    private LocalTime endTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Status status = Status.SCHEDULED;

    private String notes;               // Observações do agendamento
    private String cancellationReason;

    // Origem do agendamento: ONLINE (paciente agendou) ou MANUAL (recepção registrou)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private BookingSource source = BookingSource.MANUAL;

    @CreationTimestamp
    private LocalDateTime createdAt;

    public enum Status {
        SCHEDULED,   // Agendado
        CONFIRMED,   // Confirmado pelo paciente/clínica
        COMPLETED,   // Atendimento realizado
        CANCELLED,   // Cancelado
        NO_SHOW      // Paciente não compareceu
    }

    public enum BookingSource {
        ONLINE,     // Link público — paciente agendou sozinho
        MANUAL      // Recepção registrou no sistema
    }
}
