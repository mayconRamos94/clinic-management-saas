package com.clinica.saas.service;

import com.clinica.saas.domain.Patient;
import com.clinica.saas.dto.PatientDTO;
import com.clinica.saas.exception.BusinessException;
import com.clinica.saas.repository.ClinicRepository;
import com.clinica.saas.repository.PatientRepository;
import com.clinica.saas.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final PatientRepository patientRepo;
    private final ClinicRepository clinicRepo;

    @Transactional(readOnly = true)
    public List<PatientDTO.Response> listAll(String search) {
        UUID tenantId = TenantContext.get();
        var patients = (search != null && !search.isBlank())
                ? patientRepo.searchByClinic(tenantId, search)
                : patientRepo.findByClinicIdOrderByNameAsc(tenantId);
        return patients.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PatientDTO.Response getById(UUID id) {
        return toResponse(findSecure(id));
    }

    @Transactional
    public PatientDTO.Response create(PatientDTO.Request req) {
        var clinic = clinicRepo.findById(TenantContext.get())
                .orElseThrow(() -> new BusinessException("Clínica não encontrada"));

        var patient = patientRepo.save(Patient.builder()
                .clinic(clinic)
                .name(req.getName())
                .phone(req.getPhone())
                .email(req.getEmail())
                .cpf(req.getCpf())
                .birthDate(req.getBirthDate())
                .notes(req.getNotes())
                .build());

        return toResponse(patient);
    }

    @Transactional
    public PatientDTO.Response update(UUID id, PatientDTO.Request req) {
        var patient = findSecure(id);
        patient.setName(req.getName());
        patient.setPhone(req.getPhone());
        patient.setEmail(req.getEmail());
        patient.setCpf(req.getCpf());
        patient.setBirthDate(req.getBirthDate());
        patient.setNotes(req.getNotes());
        return toResponse(patientRepo.save(patient));
    }

    private Patient findSecure(UUID id) {
        return patientRepo.findByIdAndClinicId(id, TenantContext.get())
                .orElseThrow(() -> new BusinessException("Paciente não encontrado"));
    }

    private PatientDTO.Response toResponse(Patient p) {
        return PatientDTO.Response.builder()
                .id(p.getId())
                .name(p.getName())
                .phone(p.getPhone())
                .email(p.getEmail())
                .cpf(p.getCpf())
                .birthDate(p.getBirthDate())
                .notes(p.getNotes())
                .build();
    }
}
