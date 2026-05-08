package com.clinica.saas.service;

import com.clinica.saas.domain.Clinic;
import com.clinica.saas.domain.User;
import com.clinica.saas.dto.AuthDTO;
import com.clinica.saas.exception.BusinessException;
import com.clinica.saas.repository.ClinicRepository;
import com.clinica.saas.repository.UserRepository;
import com.clinica.saas.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final ClinicRepository clinicRepo;
    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    /**
     * Registra uma nova clínica (novo tenant) com seu admin.
     * É o ponto de entrada do SaaS — cada clínica que se cadastra
     * cria seu próprio espaço isolado no sistema.
     */
    @Transactional
    public AuthDTO.AuthResponse register(AuthDTO.RegisterRequest req) {
        // Slug único — identifica a clínica na URL e no login
        String slug = req.getClinicSlug().toLowerCase().replaceAll("[^a-z0-9-]", "-");

        if (clinicRepo.existsBySlug(slug)) {
            throw new BusinessException("Este endereço já está em uso: " + slug);
        }

        Clinic clinic = clinicRepo.save(Clinic.builder()
                .name(req.getClinicName())
                .slug(slug)
                .specialty(req.getSpecialty())
                .email(req.getEmail())
                .phone(req.getPhone())
                .build());

        User admin = userRepo.save(User.builder()
                .clinic(clinic)
                .name(req.getAdminName())
                .email(req.getEmail().toLowerCase())
                .password(encoder.encode(req.getPassword()))
                .role(User.Role.ADMIN)
                .build());

        log.info("Nova clínica registrada: {} (slug: {})", clinic.getName(), clinic.getSlug());

        String token = jwtService.generate(admin.getId(), admin.getEmail(),
                admin.getRole().name(), clinic.getId());

        return AuthDTO.AuthResponse.builder()
                .token(token)
                .name(admin.getName())
                .email(admin.getEmail())
                .role(admin.getRole().name())
                .clinicId(clinic.getId())
                .clinicName(clinic.getName())
                .clinicSlug(clinic.getSlug())
                .build();
    }

    /**
     * Login com slug da clínica + email + senha.
     * O slug identifica o tenant — mesmos emails podem existir em clínicas diferentes.
     */
    @Transactional(readOnly = true)
    public AuthDTO.AuthResponse login(AuthDTO.LoginRequest req) {
        Clinic clinic = clinicRepo.findBySlug(req.getClinicSlug())
                .orElseThrow(() -> new BusinessException("Clínica não encontrada: " + req.getClinicSlug()));

        User user = userRepo.findByEmailAndClinicId(req.getEmail().toLowerCase(), clinic.getId())
                .orElseThrow(() -> new BusinessException("Email ou senha incorretos"));

        if (!user.isActive()) {
            throw new BusinessException("Usuário inativo. Contate o administrador.");
        }

        if (!encoder.matches(req.getPassword(), user.getPassword())) {
            throw new BusinessException("Email ou senha incorretos");
        }

        String token = jwtService.generate(user.getId(), user.getEmail(),
                user.getRole().name(), clinic.getId());

        return AuthDTO.AuthResponse.builder()
                .token(token)
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .clinicId(clinic.getId())
                .clinicName(clinic.getName())
                .clinicSlug(clinic.getSlug())
                .build();
    }
}
