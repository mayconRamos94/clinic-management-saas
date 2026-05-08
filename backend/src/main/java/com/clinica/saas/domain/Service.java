package com.clinica.saas.domain;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "services")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Service {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // ── TENANT ──
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "clinic_id", nullable = false)
    private Clinic clinic;

    @Column(nullable = false)
    private String name;               // Ex: "Consulta inicial", "Retorno", "Sessão de terapia"

    private String description;

    @Column(nullable = false)
    private Integer durationMinutes;   // Duração padrão em minutos

    private BigDecimal price;

    @Builder.Default
    private boolean active = true;
}
