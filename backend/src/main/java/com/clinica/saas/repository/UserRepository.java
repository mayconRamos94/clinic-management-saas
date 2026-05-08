package com.clinica.saas.repository;

import com.clinica.saas.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    // Busca por email DENTRO do tenant — emails podem repetir entre clínicas
    Optional<User> findByEmailAndClinicId(String email, UUID clinicId);
    List<User> findByClinicId(UUID clinicId);
    boolean existsByEmailAndClinicId(String email, UUID clinicId);
}
