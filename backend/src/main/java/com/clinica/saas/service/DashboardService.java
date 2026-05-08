package com.clinica.saas.service;

import com.clinica.saas.dto.AppointmentDTO;
import com.clinica.saas.dto.DashboardDTO;
import com.clinica.saas.repository.AppointmentRepository;
import com.clinica.saas.repository.PatientRepository;
import com.clinica.saas.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final AppointmentRepository appointmentRepo;
    private final PatientRepository patientRepo;
    private final AppointmentService appointmentService;

    @Transactional(readOnly = true)
    public DashboardDTO.Response getDashboard() {
        var tenantId = TenantContext.get();
        var today = LocalDate.now();
        var tomorrow = today.plusDays(1);

        long todayCount   = appointmentRepo.countByClinicAndDate(tenantId, today);
        long scheduledTotal = appointmentRepo.countScheduledByClinic(tenantId);
        long totalPatients  = patientRepo.findByClinicIdOrderByNameAsc(tenantId).size();

        List<AppointmentDTO.Response> todaySchedule = appointmentService.listByDate(today);

        // Próximos 7 dias (excluindo hoje)
        List<AppointmentDTO.Response> upcoming = appointmentService
                .listByDateRange(tomorrow, today.plusDays(7));

        return DashboardDTO.Response.builder()
                .todayAppointments(todayCount)
                .scheduledTotal(scheduledTotal)
                .totalPatients(totalPatients)
                .todaySchedule(todaySchedule)
                .upcomingAppointments(upcoming)
                .build();
    }
}
