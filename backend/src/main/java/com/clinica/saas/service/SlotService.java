package com.clinica.saas.service;

import com.clinica.saas.domain.Appointment;
import com.clinica.saas.dto.SlotDTO;
import com.clinica.saas.repository.AppointmentRepository;
import com.clinica.saas.repository.AvailabilityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;

/**
 * Calcula os slots (horários) disponíveis para um profissional em uma data.
 *
 * Algoritmo:
 *   1. Busca os blocos de disponibilidade do profissional para o dia da semana
 *   2. Divide cada bloco em slots de N minutos (duração do serviço)
 *   3. Remove os slots que colidem com agendamentos existentes
 *   4. Retorna a lista de slots com flag de disponibilidade
 */
@Service
@RequiredArgsConstructor
public class SlotService {

    private final AvailabilityRepository availabilityRepo;
    private final AppointmentRepository appointmentRepo;

    public List<SlotDTO.Response> getSlots(UUID professionalId, LocalDate date, int durationMinutes) {
        // 1. Busca disponibilidades do profissional para este dia da semana
        var availabilities = availabilityRepo
                .findByProfessionalIdAndDayOfWeekAndActiveTrue(professionalId, date.getDayOfWeek());

        if (availabilities.isEmpty()) return List.of();

        // 2. Busca agendamentos já existentes neste dia
        var existing = appointmentRepo
                .findByProfessionalIdAndAppointmentDateOrderByStartTimeAsc(professionalId, date)
                .stream()
                .filter(a -> a.getStatus() != Appointment.Status.CANCELLED &&
                             a.getStatus() != Appointment.Status.NO_SHOW)
                .toList();

        // 3. Gera todos os slots possíveis dentro dos blocos de disponibilidade
        List<SlotDTO.Response> slots = new ArrayList<>();

        for (var avail : availabilities) {
            LocalTime cursor = avail.getStartTime();
            LocalTime blockEnd = avail.getEndTime();

            while (!cursor.plusMinutes(durationMinutes).isAfter(blockEnd)) {
                LocalTime slotEnd = cursor.plusMinutes(durationMinutes);

                // Verifica se algum agendamento existente colide com este slot

                LocalTime currentCursor = cursor;
                boolean occupied = existing.stream().anyMatch(appt ->
                        appt.getStartTime().isBefore(slotEnd) &&
                        appt.getEndTime().isAfter(currentCursor)
                );

                // Não mostra slots no passado para hoje
                boolean isPast = date.isEqual(LocalDate.now()) &&
                                 cursor.isBefore(LocalTime.now().plusMinutes(30));

                slots.add(SlotDTO.Response.builder()
                        .startTime(cursor)
                        .endTime(slotEnd)
                        .available(!occupied && !isPast)
                        .build());

                cursor = cursor.plusMinutes(durationMinutes);
            }
        }

        return slots;
    }
}
