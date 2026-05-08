package com.clinica.saas.service;

import com.clinica.saas.domain.Service;
import com.clinica.saas.dto.ServiceDTO;
import com.clinica.saas.exception.BusinessException;
import com.clinica.saas.repository.ClinicRepository;
import com.clinica.saas.repository.ServiceRepository;
import com.clinica.saas.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@org.springframework.stereotype.Service
@RequiredArgsConstructor
public class ServiceCatalogService {

    private final ServiceRepository serviceRepo;
    private final ClinicRepository clinicRepo;

    @Transactional(readOnly = true)
    public List<ServiceDTO.Response> listAll() {
        return serviceRepo.findByClinicIdAndActiveTrue(TenantContext.get())
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public ServiceDTO.Response create(ServiceDTO.Request req) {
        var clinic = clinicRepo.findById(TenantContext.get())
                .orElseThrow(() -> new BusinessException("Clínica não encontrada"));
        var s = serviceRepo.save(Service.builder()
                .clinic(clinic)
                .name(req.getName())
                .description(req.getDescription())
                .durationMinutes(req.getDurationMinutes())
                .price(req.getPrice())
                .build());
        return toResponse(s);
    }

    @Transactional
    public ServiceDTO.Response update(UUID id, ServiceDTO.Request req) {
        var s = serviceRepo.findByIdAndClinicId(id, TenantContext.get())
                .orElseThrow(() -> new BusinessException("Serviço não encontrado"));
        s.setName(req.getName());
        s.setDescription(req.getDescription());
        s.setDurationMinutes(req.getDurationMinutes());
        s.setPrice(req.getPrice());
        return toResponse(serviceRepo.save(s));
    }

    @Transactional
    public void deactivate(UUID id) {
        var s = serviceRepo.findByIdAndClinicId(id, TenantContext.get())
                .orElseThrow(() -> new BusinessException("Serviço não encontrado"));
        s.setActive(false);
        serviceRepo.save(s);
    }

    public ServiceDTO.Response toResponse(Service s) {
        return ServiceDTO.Response.builder()
                .id(s.getId())
                .name(s.getName())
                .description(s.getDescription())
                .durationMinutes(s.getDurationMinutes())
                .price(s.getPrice())
                .active(s.isActive())
                .build();
    }
}
