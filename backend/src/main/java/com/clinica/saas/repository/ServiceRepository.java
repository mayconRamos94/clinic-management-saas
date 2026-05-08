package com.clinica.saas.repository;

import com.clinica.saas.domain.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ServiceRepository extends JpaRepository<Service, UUID> {
    List<Service> findByClinicIdAndActiveTrue(UUID clinicId);
    Optional<Service> findByIdAndClinicId(UUID id, UUID clinicId);
}
