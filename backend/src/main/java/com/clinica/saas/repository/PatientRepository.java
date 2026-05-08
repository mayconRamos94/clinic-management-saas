package com.clinica.saas.repository;

import com.clinica.saas.domain.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PatientRepository extends JpaRepository<Patient, UUID> {
    List<Patient> findByClinicIdOrderByNameAsc(UUID clinicId);
    Optional<Patient> findByIdAndClinicId(UUID id, UUID clinicId);

    @Query("SELECT p FROM Patient p WHERE p.clinic.id = :clinicId AND " +
           "(LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "p.phone LIKE CONCAT('%', :search, '%'))")
    List<Patient> searchByClinic(UUID clinicId, String search);
}
