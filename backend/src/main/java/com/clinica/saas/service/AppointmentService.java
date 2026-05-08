package com.clinica.saas.service;

import com.clinica.saas.domain.Appointment;
import com.clinica.saas.domain.Patient;
import com.clinica.saas.domain.Service;
import com.clinica.saas.dto.AppointmentDTO;
import com.clinica.saas.exception.BusinessException;
import com.clinica.saas.repository.*;
import com.clinica.saas.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@org.springframework.stereotype.Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepo;
    private final ProfessionalRepository professionalRepo;
    private final PatientRepository patientRepo;
    private final ServiceRepository serviceRepo;
    private final ClinicRepository clinicRepo;

    @Transactional(readOnly = true)
    public List<AppointmentDTO.Response> listByDate(LocalDate date) {
        UUID tenantId = TenantContext.get();
        return appointmentRepo
                .findByClinicIdAndAppointmentDateOrderByStartTimeAsc(tenantId, date)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO.Response> listByDateRange(LocalDate start, LocalDate end) {
        UUID tenantId = TenantContext.get();
        return appointmentRepo
                .findByClinicIdAndAppointmentDateBetweenOrderByAppointmentDateAscStartTimeAsc(tenantId, start, end)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public AppointmentDTO.Response getById(UUID id) {
        return toResponse(findSecure(id));
    }

    @Transactional
    public AppointmentDTO.Response create(AppointmentDTO.Request req) {
        UUID tenantId = TenantContext.get();

        var professional = professionalRepo.findByIdAndClinicId(req.getProfessionalId(), tenantId)
                .orElseThrow(() -> new BusinessException("Profissional não encontrado"));

        var patient = patientRepo.findByIdAndClinicId(req.getPatientId(), tenantId)
                .orElseThrow(() -> new BusinessException("Paciente não encontrado"));

        var clinic = clinicRepo.findById(tenantId)
                .orElseThrow(() -> new BusinessException("Clínica não encontrada"));

        int duration = 60;
        Service service = null;
        if (req.getServiceId() != null) {
            service = serviceRepo.findByIdAndClinicId(req.getServiceId(), tenantId)
                    .orElseThrow(() -> new BusinessException("Serviço não encontrado"));
            duration = service.getDurationMinutes();
        }

        LocalTime endTime = req.getStartTime().plusMinutes(duration);
        checkConflict(professional.getId(), req.getAppointmentDate(), req.getStartTime(), endTime, null);

        Appointment appt = appointmentRepo.save(Appointment.builder()
                .clinic(clinic)
                .professional(professional)
                .patient(patient)
                .service(service)
                .appointmentDate(req.getAppointmentDate())
                .startTime(req.getStartTime())
                .endTime(endTime)
                .notes(req.getNotes())
                .source(Appointment.BookingSource.MANUAL)
                .status(Appointment.Status.SCHEDULED)
                .build());

        return toResponse(appt);
    }

    @Transactional
    public AppointmentDTO.Response createPublic(UUID clinicId, AppointmentDTO.PublicRequest req) {
        var clinic = clinicRepo.findById(clinicId)
                .orElseThrow(() -> new BusinessException("Clínica não encontrada"));

        var professional = professionalRepo.findByIdAndClinicId(req.getProfessionalId(), clinicId)
                .orElseThrow(() -> new BusinessException("Profissional não encontrado"));

        var service = serviceRepo.findByIdAndClinicId(req.getServiceId(), clinicId)
                .orElseThrow(() -> new BusinessException("Serviço não encontrado"));

        LocalTime endTime = req.getStartTime().plusMinutes(service.getDurationMinutes());
        checkConflict(professional.getId(), req.getAppointmentDate(), req.getStartTime(), endTime, null);

        var patient = patientRepo.searchByClinic(clinicId, req.getPatientPhone())
                .stream()
                .filter(p -> p.getPhone().replaceAll("[^0-9]", "")
                              .equals(req.getPatientPhone().replaceAll("[^0-9]", "")))
                .findFirst()
                .orElseGet(() -> patientRepo.save(Patient.builder()
                        .clinic(clinic)
                        .name(req.getPatientName())
                        .phone(req.getPatientPhone())
                        .email(req.getPatientEmail())
                        .build()));

        Appointment appt = appointmentRepo.save(Appointment.builder()
                .clinic(clinic)
                .professional(professional)
                .patient(patient)
                .service(service)
                .appointmentDate(req.getAppointmentDate())
                .startTime(req.getStartTime())
                .endTime(endTime)
                .notes(req.getNotes())
                .source(Appointment.BookingSource.ONLINE)
                .status(Appointment.Status.SCHEDULED)
                .build());

        return toResponse(appt);
    }

    @Transactional
    public AppointmentDTO.Response updateStatus(UUID id, String status, String reason) {
        Appointment appt = findSecure(id);
        try {
            appt.setStatus(Appointment.Status.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new BusinessException("Status inválido: " + status);
        }
        if (reason != null) appt.setCancellationReason(reason);
        return toResponse(appointmentRepo.save(appt));
    }

    @Transactional
    public void cancel(UUID id, String reason) {
        Appointment appt = findSecure(id);
        appt.setStatus(Appointment.Status.CANCELLED);
        appt.setCancellationReason(reason);
        appointmentRepo.save(appt);
    }

    private Appointment findSecure(UUID id) {
        return appointmentRepo.findByIdAndClinicId(id, TenantContext.get())
                .orElseThrow(() -> new BusinessException("Agendamento não encontrado"));
    }

    private void checkConflict(UUID professionalId, LocalDate date,
                                LocalTime start, LocalTime end, UUID excludeId) {
        boolean conflict = appointmentRepo.hasConflict(professionalId, date, start, end, excludeId);
        if (conflict) {
            throw new BusinessException(
                "Conflito de horário: profissional já tem agendamento entre " + start + " e " + end);
        }
    }

    AppointmentDTO.Response toResponse(Appointment a) {
        return AppointmentDTO.Response.builder()
                .id(a.getId())
                .patientName(a.getPatient().getName())
                .patientPhone(a.getPatient().getPhone())
                .professionalName(a.getProfessional().getName())
                .serviceName(a.getService() != null ? a.getService().getName() : null)
                .durationMinutes(a.getService() != null ? a.getService().getDurationMinutes() : null)
                .appointmentDate(a.getAppointmentDate())
                .startTime(a.getStartTime())
                .endTime(a.getEndTime())
                .status(a.getStatus().name())
                .source(a.getSource().name())
                .notes(a.getNotes())
                .build();
    }
}
