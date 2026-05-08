package com.clinica.saas.repository;

import com.clinica.saas.domain.Availability;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.DayOfWeek;
import java.util.List;
import java.util.UUID;

@Repository
public interface AvailabilityRepository extends JpaRepository<Availability, UUID> {
    List<Availability> findByProfessionalIdAndActiveTrueOrderByDayOfWeekAscStartTimeAsc(UUID professionalId);
    List<Availability> findByProfessionalIdAndDayOfWeekAndActiveTrue(UUID professionalId, DayOfWeek day);
}
