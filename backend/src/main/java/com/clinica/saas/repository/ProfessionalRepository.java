package com.clinica.saas.repository;

import com.clinica.saas.domain.Professional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProfessionalRepository extends JpaRepository<Professional, UUID> {
    List<Professional> findByClinicIdAndActiveTrue(UUID clinicId);
    Optional<Professional> findByIdAndClinicId(UUID id, UUID clinicId);
}
