package com.clinica.saas.repository;

import com.clinica.saas.domain.Clinic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ClinicRepository extends JpaRepository<Clinic, UUID> {
    Optional<Clinic> findBySlug(String slug);
    boolean existsBySlug(String slug);
    boolean existsByEmail(String email);
}
