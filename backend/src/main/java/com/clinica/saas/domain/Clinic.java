package com.clinica.saas.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Clinic é o TENANT raiz do sistema.
 * Cada clínica/consultório tem seu UUID como tenant_id em todas as outras tabelas.
 * Dados de clínicas diferentes NUNCA se misturam.
 */
@Entity
@Table(name = "clinics")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Clinic {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    // Slug único — ex: "clinica-dra-ana" — usado na URL pública de agendamento
    @Column(nullable = false, unique = true)
    private String slug;

    private String specialty;       // Ex: "Dermatologia", "Psicologia"
    private String phone;
    private String email;
    private String address;
    private String logoUrl;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    @OneToMany(mappedBy = "clinic", cascade = CascadeType.ALL)
    private List<User> users;

    @OneToMany(mappedBy = "clinic", cascade = CascadeType.ALL)
    private List<Professional> professionals;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
