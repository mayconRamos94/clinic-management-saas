package com.clinica.saas.service;

import com.clinica.saas.domain.Availability;
import com.clinica.saas.domain.Professional;
import com.clinica.saas.dto.AvailabilityDTO;
import com.clinica.saas.dto.ProfessionalDTO;
import com.clinica.saas.dto.SlotDTO;
import com.clinica.saas.exception.BusinessException;
import com.clinica.saas.repository.AvailabilityRepository;
import com.clinica.saas.repository.ClinicRepository;
import com.clinica.saas.repository.ProfessionalRepository;
import com.clinica.saas.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProfessionalService {

    private final ProfessionalRepository professionalRepo;
    private final AvailabilityRepository availabilityRepo;
    private final ClinicRepository clinicRepo;
    private final SlotService slotService;

    @Transactional(readOnly = true)
    public List<ProfessionalDTO.Response> listAll() {
        return professionalRepo.findByClinicIdAndActiveTrue(TenantContext.get())
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ProfessionalDTO.Response getById(UUID id) {
        return toResponse(findSecure(id));
    }

    @Transactional
    public ProfessionalDTO.Response create(ProfessionalDTO.Request req) {
        var clinic = clinicRepo.findById(TenantContext.get())
                .orElseThrow(() -> new BusinessException("Clínica não encontrada"));

        var prof = professionalRepo.save(Professional.builder()
                .clinic(clinic)
                .name(req.getName())
                .title(req.getTitle())
                .specialty(req.getSpecialty())
                .bio(req.getBio())
                .registerNumber(req.getRegisterNumber())
                .calendarColor(req.getCalendarColor())
                .build());

        return toResponse(prof);
    }

    @Transactional
    public ProfessionalDTO.Response update(UUID id, ProfessionalDTO.Request req) {
        var prof = findSecure(id);
        prof.setName(req.getName());
        prof.setTitle(req.getTitle());
        prof.setSpecialty(req.getSpecialty());
        prof.setBio(req.getBio());
        prof.setRegisterNumber(req.getRegisterNumber());
        prof.setCalendarColor(req.getCalendarColor());
        return toResponse(professionalRepo.save(prof));
    }

    @Transactional
    public List<AvailabilityDTO.Response> setAvailability(UUID professionalId,
                                                           List<AvailabilityDTO.Request> slots) {
        var prof = findSecure(professionalId);
        var existing = availabilityRepo
                .findByProfessionalIdAndActiveTrueOrderByDayOfWeekAscStartTimeAsc(professionalId);
        availabilityRepo.deleteAll(existing);

        var saved = slots.stream().map(s ->
                availabilityRepo.save(Availability.builder()
                        .professional(prof)
                        .dayOfWeek(s.getDayOfWeek())
                        .startTime(s.getStartTime())
                        .endTime(s.getEndTime())
                        .build())
        ).toList();

        return saved.stream().map(a -> AvailabilityDTO.Response.builder()
                .id(a.getId())
                .dayOfWeek(a.getDayOfWeek())
                .startTime(a.getStartTime())
                .endTime(a.getEndTime())
                .build()).toList();
    }

    // Delegação para SlotService — chamado pelo ProfessionalController
    public List<SlotDTO.Response> getSlots(UUID professionalId, LocalDate date, int duration) {
        findSecure(professionalId); // valida que pertence ao tenant
        return slotService.getSlots(professionalId, date, duration);
    }

    private Professional findSecure(UUID id) {
        return professionalRepo.findByIdAndClinicId(id, TenantContext.get())
                .orElseThrow(() -> new BusinessException("Profissional não encontrado"));
    }

    private ProfessionalDTO.Response toResponse(Professional p) {
        var availabilities = availabilityRepo
                .findByProfessionalIdAndActiveTrueOrderByDayOfWeekAscStartTimeAsc(p.getId())
                .stream()
                .map(a -> AvailabilityDTO.Response.builder()
                        .id(a.getId())
                        .dayOfWeek(a.getDayOfWeek())
                        .startTime(a.getStartTime())
                        .endTime(a.getEndTime())
                        .build())
                .toList();

        return ProfessionalDTO.Response.builder()
                .id(p.getId())
                .name(p.getName())
                .title(p.getTitle())
                .specialty(p.getSpecialty())
                .bio(p.getBio())
                .registerNumber(p.getRegisterNumber())
                .calendarColor(p.getCalendarColor())
                .active(p.isActive())
                .availabilities(availabilities)
                .build();
    }
}
