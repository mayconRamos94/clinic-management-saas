package com.clinica.saas.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.UUID;

/**
 * Define a disponibilidade semanal de um profissional.
 * Ex: Dra. Ana — Segunda, 08:00–12:00 e 14:00–18:00
 *
 * O sistema usa isso para calcular os horários livres
 * ao exibir a agenda pública de agendamento.
 */
@Entity
@Table(name = "availabilities")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Availability {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // ── TENANT (via professional) ──
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "professional_id", nullable = false)
    private Professional professional;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DayOfWeek dayOfWeek;       // MONDAY, TUESDAY, etc.

    @Column(nullable = false)
    private LocalTime startTime;       // Ex: 08:00

    @Column(nullable = false)
    private LocalTime endTime;         // Ex: 12:00

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;
}
