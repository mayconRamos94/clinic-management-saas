package com.clinica.saas.service;

import com.clinica.saas.dto.ClinicDTO;
import com.clinica.saas.exception.BusinessException;
import com.clinica.saas.repository.ClinicRepository;
import com.clinica.saas.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ClinicService {

    private final ClinicRepository clinicRepo;

    @Transactional(readOnly = true)
    public ClinicDTO.Response get() {
        var clinic = clinicRepo.findById(TenantContext.get())
                .orElseThrow(() -> new BusinessException("Clínica não encontrada"));
        var r = new ClinicDTO.Response();
        r.setId(clinic.getId());
        r.setName(clinic.getName());
        r.setSlug(clinic.getSlug());
        r.setSpecialty(clinic.getSpecialty());
        r.setPhone(clinic.getPhone());
        r.setEmail(clinic.getEmail());
        r.setAddress(clinic.getAddress());
        return r;
    }

    @Transactional
    public ClinicDTO.Response patch(ClinicDTO.UpdateRequest req) {
        var clinic = clinicRepo.findById(TenantContext.get())
                .orElseThrow(() -> new BusinessException("Clínica não encontrada"));
        if (req.getName() != null) clinic.setName(req.getName());
        if (req.getSpecialty() != null) clinic.setSpecialty(req.getSpecialty());
        if (req.getPhone() != null) clinic.setPhone(req.getPhone());
        if (req.getAddress() != null) clinic.setAddress(req.getAddress());
        clinicRepo.save(clinic);
        return get();
    }
}
