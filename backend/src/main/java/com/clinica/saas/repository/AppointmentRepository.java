package com.clinica.saas.repository;

import com.clinica.saas.domain.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {

    List<Appointment> findByClinicIdAndAppointmentDateOrderByStartTimeAsc(UUID clinicId, LocalDate date);

    List<Appointment> findByProfessionalIdAndAppointmentDateOrderByStartTimeAsc(UUID professionalId, LocalDate date);

    List<Appointment> findByClinicIdAndAppointmentDateBetweenOrderByAppointmentDateAscStartTimeAsc(
            UUID clinicId, LocalDate start, LocalDate end);

    Optional<Appointment> findByIdAndClinicId(UUID id, UUID clinicId);

    /**
     * Detecta conflito de horário para um profissional.
     * Usado antes de criar/editar um agendamento para garantir que
     * o profissional não tenha dois pacientes no mesmo horário.
     */
    @Query("""
        SELECT COUNT(a) > 0 FROM Appointment a
        WHERE a.professional.id = :professionalId
        AND a.appointmentDate = :date
        AND a.status NOT IN ('CANCELLED', 'NO_SHOW')
        AND a.startTime < :endTime
        AND a.endTime > :startTime
        AND (:excludeId IS NULL OR a.id != :excludeId)
    """)
    boolean hasConflict(UUID professionalId, LocalDate date,
                        LocalTime startTime, LocalTime endTime,
                        UUID excludeId);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.clinic.id = :clinicId AND a.appointmentDate = :date AND a.status != 'CANCELLED'")
    long countByClinicAndDate(UUID clinicId, LocalDate date);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.clinic.id = :clinicId AND a.status = 'SCHEDULED'")
    long countScheduledByClinic(UUID clinicId);
}
