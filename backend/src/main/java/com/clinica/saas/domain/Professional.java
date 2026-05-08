package com.clinica.saas.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "professionals")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Professional {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // ── TENANT ──
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "clinic_id", nullable = false)
    private Clinic clinic;

    @Column(nullable = false)
    private String name;

    private String title;           // Ex: "Dra.", "Dr.", "Prof."
    private String specialty;       // Ex: "Cardiologia", "Psicologia"
    private String bio;
    private String avatarUrl;
    private String registerNumber;  // CRM, CRP, etc.

    @Builder.Default
    private boolean active = true;

    // Cor de identificação na agenda (ex: #4f9cf9)
    private String calendarColor;

    @OneToMany(mappedBy = "professional", cascade = CascadeType.ALL)
    private List<Availability> availabilities;

    @OneToMany(mappedBy = "professional")
    private List<Appointment> appointments;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
