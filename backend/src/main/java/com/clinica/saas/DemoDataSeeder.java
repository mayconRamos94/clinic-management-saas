package com.clinica.saas;

import com.clinica.saas.domain.*;
import com.clinica.saas.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.*;
import java.util.List;
import java.util.Random;

/**
 * Popula o banco com dados realistas de demonstração.
 * Executado automaticamente no boot quando DEMO_SEED=true e banco vazio.
 *
 * Cria:
 *   - 2 clínicas (Psicologia e Dermatologia) — tenants totalmente isolados
 *   - 2 profissionais por clínica com disponibilidades semanais
 *   - 4 serviços por clínica com preços e durações reais
 *   - 10 pacientes por clínica
 *   - ~40 agendamentos distribuídos: passados (concluídos), hoje, futuros
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DemoDataSeeder {

    private final ClinicRepository clinicRepo;
    private final UserRepository userRepo;
    private final ProfessionalRepository profRepo;
    private final ServiceRepository serviceRepo;
    private final PatientRepository patientRepo;
    private final AppointmentRepository appointmentRepo;
    private final AvailabilityRepository availabilityRepo;
    private final PasswordEncoder encoder;

    private static final String DEMO_PASSWORD = "Demo@123";
    private final Random rng = new Random(42); // seed fixo = resultados determinísticos

    public void run() {
        if (clinicRepo.count() > 0) return;
        log.info("🌱 Populando dados de demonstração...");

        seedPsychologyClinic();
        seedDermatologyClinic();

        log.info("✅ Seed concluído!");
        log.info("   🏥 clinica-bem-estar  → admin@bem-estar.com  / Demo@123");
        log.info("   🏥 dermacare          → admin@dermacare.com  / Demo@123");
        log.info("   📅 Agendamentos criados: {}", appointmentRepo.count());
    }

    // ── CLÍNICA 1: PSICOLOGIA ─────────────────────────────────────────────────

    private void seedPsychologyClinic() {
        Clinic clinic = clinicRepo.save(Clinic.builder()
                .name("Clínica Psicologia Bem-Estar")
                .slug("clinica-bem-estar")
                .specialty("Psicologia")
                .phone("(11) 3456-7890")
                .email("contato@bem-estar.com.br")
                .address("Rua Augusta, 876 — Consolação, São Paulo/SP")
                .build());

        // Usuários
        userRepo.save(user(clinic, "Dra. Mariana Souza", "admin@bem-estar.com", User.Role.ADMIN));
        userRepo.save(user(clinic, "Carla Recepção", "recepcao@bem-estar.com", User.Role.RECEPTIONIST));

        // Profissionais
        Professional draMari = profRepo.save(Professional.builder()
                .clinic(clinic).name("Dra. Mariana Souza").title("Dra.")
                .specialty("Psicologia Clínica").registerNumber("CRP 06/12345")
                .bio("Especialista em ansiedade e TCC. 12 anos de experiência clínica.")
                .calendarColor("#6c63ff").build());

        Professional draPaula = profRepo.save(Professional.builder()
                .clinic(clinic).name("Dra. Paula Ferreira").title("Dra.")
                .specialty("Psicologia Infantil").registerNumber("CRP 06/54321")
                .bio("Atendimento de crianças e adolescentes. Especialista em TDAH e autismo.")
                .calendarColor("#f9a826").build());

        // Disponibilidades
        List<DayOfWeek> segsex = List.of(DayOfWeek.MONDAY, DayOfWeek.TUESDAY,
                DayOfWeek.WEDNESDAY, DayOfWeek.THURSDAY, DayOfWeek.FRIDAY);

        for (DayOfWeek d : segsex) {
            avail(draMari, d, "08:00", "12:00");
            avail(draMari, d, "14:00", "18:00");
        }
        for (DayOfWeek d : List.of(DayOfWeek.MONDAY, DayOfWeek.WEDNESDAY, DayOfWeek.FRIDAY)) {
            avail(draPaula, d, "09:00", "17:00");
        }

        // Serviços
        Service sessao = serviceRepo.save(service(clinic, "Sessão de Psicoterapia",
                "Atendimento individual de 50 minutos", 50, "180.00"));
        Service avaliacao = serviceRepo.save(service(clinic, "Avaliação Psicológica",
                "Primeira consulta — anamnese completa (80 min)", 80, "250.00"));
        Service grupal = serviceRepo.save(service(clinic, "Terapia em Grupo",
                "Sessão em grupo de até 8 participantes", 90, "90.00"));
        Service retorno = serviceRepo.save(service(clinic, "Retorno",
                "Consulta de acompanhamento (30 min)", 30, "120.00"));

        // Pacientes
        List<Patient> patients = List.of(
                patient(clinic, "Ana Carolina Lima",    "(11) 99234-5678", "ana.lima@gmail.com",    1992, 3,  15, "Ansiedade e síndrome do pânico. Alérgica a AAS."),
                patient(clinic, "João Pedro Santos",    "(11) 98765-4321", "joao.s@outlook.com",    1988, 7,  22, null),
                patient(clinic, "Camila Rodrigues",     "(11) 97654-3210", null,                    2001, 11,  5, "Paciente adolescente — TDAH. Acompanhada pelos pais."),
                patient(clinic, "Fernanda Alves",       "(11) 96543-2109", "fer.alves@gmail.com",   1985, 4,  30, null),
                patient(clinic, "Marcos Oliveira",      "(11) 95432-1098", null,                    1979, 9,  12, "Sessões quinzenais por preferência"),
                patient(clinic, "Beatriz Mendes",       "(11) 94321-0987", "bea.m@gmail.com",       1996, 1,   8, null),
                patient(clinic, "Rafael Costa",         "(11) 93210-9876", "rafael.c@empresa.com",  1983, 6,  17, "Encaminhado pelo psiquiatra Dr. Torres"),
                patient(clinic, "Luísa Ferreira",       "(11) 92109-8765", "luisa.f@gmail.com",     2005, 2,  28, "Menor de idade — responsável: Célia Ferreira"),
                patient(clinic, "Carlos Eduardo Lima",  "(11) 91098-7654", "carlosedu@gmail.com",   1971, 8,   3, null),
                patient(clinic, "Sophia Nascimento",    "(11) 90987-6543", "sophia.n@gmail.com",    1999, 12, 20, null)
        );
        patients.forEach(patientRepo::save);

        // Agendamentos — passados (concluídos), hoje, futuros
        LocalDate today = LocalDate.now();

        // Passados — últimas 3 semanas (COMPLETED)
        appt(clinic, draMari, patients.get(0), sessao,    today.minusDays(14), "08:00", Appointment.Status.COMPLETED, Appointment.BookingSource.ONLINE);
        appt(clinic, draMari, patients.get(1), avaliacao, today.minusDays(13), "10:00", Appointment.Status.COMPLETED, Appointment.BookingSource.MANUAL);
        appt(clinic, draMari, patients.get(3), sessao,    today.minusDays(12), "14:00", Appointment.Status.COMPLETED, Appointment.BookingSource.ONLINE);
        appt(clinic, draPaula, patients.get(2), avaliacao, today.minusDays(11), "09:00", Appointment.Status.COMPLETED, Appointment.BookingSource.MANUAL);
        appt(clinic, draMari, patients.get(4), sessao,    today.minusDays(10), "08:00", Appointment.Status.COMPLETED, Appointment.BookingSource.ONLINE);
        appt(clinic, draMari, patients.get(5), retorno,   today.minusDays(9),  "11:00", Appointment.Status.COMPLETED, Appointment.BookingSource.MANUAL);
        appt(clinic, draMari, patients.get(6), sessao,    today.minusDays(7),  "09:00", Appointment.Status.COMPLETED, Appointment.BookingSource.ONLINE);
        appt(clinic, draPaula, patients.get(7), sessao,   today.minusDays(6),  "10:00", Appointment.Status.COMPLETED, Appointment.BookingSource.MANUAL);
        appt(clinic, draMari, patients.get(8), sessao,    today.minusDays(5),  "14:00", Appointment.Status.NO_SHOW,   Appointment.BookingSource.ONLINE);
        appt(clinic, draMari, patients.get(9), avaliacao, today.minusDays(3),  "16:00", Appointment.Status.COMPLETED, Appointment.BookingSource.ONLINE);
        appt(clinic, draMari, patients.get(0), sessao,    today.minusDays(2),  "08:00", Appointment.Status.COMPLETED, Appointment.BookingSource.ONLINE);

        // Hoje
        appt(clinic, draMari, patients.get(0), sessao,    today, "08:00", Appointment.Status.CONFIRMED, Appointment.BookingSource.ONLINE);
        appt(clinic, draMari, patients.get(1), sessao,    today, "09:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.MANUAL);
        appt(clinic, draMari, patients.get(3), retorno,   today, "11:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
        appt(clinic, draMari, patients.get(6), sessao,    today, "14:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.MANUAL);
        appt(clinic, draPaula, patients.get(2), sessao,   today, "09:00", Appointment.Status.CONFIRMED, Appointment.BookingSource.ONLINE);
        appt(clinic, draPaula, patients.get(7), sessao,   today, "11:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.MANUAL);

        // Futuros — próximas 2 semanas
        appt(clinic, draMari, patients.get(4), sessao,    today.plusDays(1),  "08:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
        appt(clinic, draMari, patients.get(5), sessao,    today.plusDays(1),  "10:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.MANUAL);
        appt(clinic, draMari, patients.get(9), avaliacao, today.plusDays(2),  "14:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
        appt(clinic, draPaula, patients.get(2), sessao,   today.plusDays(3),  "09:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
        appt(clinic, draMari, patients.get(0), sessao,    today.plusDays(7),  "08:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
        appt(clinic, draMari, patients.get(1), sessao,    today.plusDays(8),  "10:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.MANUAL);
        appt(clinic, draMari, patients.get(8), sessao,    today.plusDays(10), "14:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
        appt(clinic, draPaula, patients.get(7), avaliacao,today.plusDays(11), "09:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
    }

    // ── CLÍNICA 2: DERMATOLOGIA ───────────────────────────────────────────────

    private void seedDermatologyClinic() {
        Clinic clinic = clinicRepo.save(Clinic.builder()
                .name("DermaCare Consultório")
                .slug("dermacare")
                .specialty("Dermatologia")
                .phone("(11) 4567-8901")
                .email("contato@dermacare.com.br")
                .address("Av. Paulista, 1636 — Bela Vista, São Paulo/SP")
                .build());

        userRepo.save(user(clinic, "Dr. Ricardo Mota", "admin@dermacare.com", User.Role.ADMIN));
        userRepo.save(user(clinic, "Juliana Recepção", "recepcao@dermacare.com", User.Role.RECEPTIONIST));

        Professional drRicardo = profRepo.save(Professional.builder()
                .clinic(clinic).name("Dr. Ricardo Mota").title("Dr.")
                .specialty("Dermatologia Clínica").registerNumber("CRM SP 123456")
                .bio("Especialista em dermatologia clínica e cirúrgica. 15 anos de experiência.")
                .calendarColor("#059669").build());

        Professional draLucia = profRepo.save(Professional.builder()
                .clinic(clinic).name("Dra. Lúcia Campos").title("Dra.")
                .specialty("Dermatologia Estética").registerNumber("CRM SP 654321")
                .bio("Especialista em procedimentos estéticos dermatológicos e rejuvenescimento.")
                .calendarColor("#e05c8a").build());

        for (DayOfWeek d : List.of(DayOfWeek.MONDAY, DayOfWeek.TUESDAY, DayOfWeek.WEDNESDAY, DayOfWeek.THURSDAY)) {
            avail(drRicardo, d, "08:00", "12:00");
            avail(drRicardo, d, "13:00", "17:00");
        }
        for (DayOfWeek d : List.of(DayOfWeek.TUESDAY, DayOfWeek.THURSDAY, DayOfWeek.FRIDAY)) {
            avail(draLucia, d, "09:00", "18:00");
        }

        Service consulta = serviceRepo.save(service(clinic, "Consulta Dermatológica",
                "Avaliação completa da pele, unhas e cabelos", 30, "220.00"));
        Service biopsia = serviceRepo.save(service(clinic, "Biópsia de Pele",
                "Procedimento para diagnóstico de lesões suspeitas", 45, "380.00"));
        Service peeling = serviceRepo.save(service(clinic, "Peeling Químico",
                "Procedimento estético de renovação celular", 60, "450.00"));
        Service botox = serviceRepo.save(service(clinic, "Aplicação de Botox",
                "Tratamento para linhas de expressão", 40, "890.00"));

        List<Patient> patients = List.of(
                patient(clinic, "Renata Oliveira",    "(11) 88765-4321", "renata.o@gmail.com",   1990, 5,  10, "Psoríase em tratamento. Evitar exposição solar."),
                patient(clinic, "Thiago Barbosa",     "(11) 87654-3210", "thiago.b@gmail.com",   1985, 3,  22, null),
                patient(clinic, "Isabela Rocha",      "(11) 86543-2109", null,                   2000, 9,  14, null),
                patient(clinic, "Eduardo Marques",    "(11) 85432-1098", "eduardo.m@empresa.com",1978, 11, 30, "Diabetes tipo 2 — informar antes de procedimentos"),
                patient(clinic, "Patrícia Souza",     "(11) 84321-0987", "patricia.s@gmail.com", 1993, 7,   5, null),
                patient(clinic, "André Lima",         "(11) 83210-9876", "andre.l@gmail.com",    1988, 1,  18, null),
                patient(clinic, "Vanessa Castro",     "(11) 82109-8765", "vanessa.c@gmail.com",  1995, 4,  25, "Alergia a anestésicos locais — usar apenas xilocaína"),
                patient(clinic, "Bruno Ferreira",     "(11) 81098-7654", null,                   1982, 8,   7, null),
                patient(clinic, "Carla Nunes",        "(11) 80987-6543", "carla.n@gmail.com",    1997, 6,  11, null),
                patient(clinic, "Rodrigo Almeida",    "(11) 79876-5432", "rodrigo.a@gmail.com",  1975, 2,  28, null)
        );
        patients.forEach(patientRepo::save);

        LocalDate today = LocalDate.now();

        // Passados
        appt(clinic, drRicardo, patients.get(0), consulta, today.minusDays(10), "08:00", Appointment.Status.COMPLETED, Appointment.BookingSource.MANUAL);
        appt(clinic, drRicardo, patients.get(1), biopsia,  today.minusDays(8),  "09:00", Appointment.Status.COMPLETED, Appointment.BookingSource.ONLINE);
        appt(clinic, draLucia,  patients.get(2), peeling,  today.minusDays(6),  "10:00", Appointment.Status.COMPLETED, Appointment.BookingSource.ONLINE);
        appt(clinic, draLucia,  patients.get(4), botox,    today.minusDays(5),  "14:00", Appointment.Status.COMPLETED, Appointment.BookingSource.ONLINE);
        appt(clinic, drRicardo, patients.get(3), consulta, today.minusDays(4),  "08:00", Appointment.Status.CANCELLED, Appointment.BookingSource.MANUAL);
        appt(clinic, draLucia,  patients.get(5), peeling,  today.minusDays(2),  "11:00", Appointment.Status.COMPLETED, Appointment.BookingSource.ONLINE);

        // Hoje
        appt(clinic, drRicardo, patients.get(6), consulta, today, "08:00", Appointment.Status.CONFIRMED, Appointment.BookingSource.ONLINE);
        appt(clinic, drRicardo, patients.get(7), biopsia,  today, "09:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.MANUAL);
        appt(clinic, draLucia,  patients.get(8), botox,    today, "10:00", Appointment.Status.CONFIRMED, Appointment.BookingSource.ONLINE);
        appt(clinic, draLucia,  patients.get(9), peeling,  today, "14:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);

        // Futuros
        appt(clinic, drRicardo, patients.get(0), consulta, today.plusDays(2),  "08:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
        appt(clinic, draLucia,  patients.get(2), botox,    today.plusDays(3),  "10:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
        appt(clinic, drRicardo, patients.get(4), biopsia,  today.plusDays(5),  "09:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.MANUAL);
        appt(clinic, draLucia,  patients.get(5), peeling,  today.plusDays(7),  "14:00", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
        appt(clinic, drRicardo, patients.get(1), consulta, today.plusDays(9),  "08:30", Appointment.Status.SCHEDULED, Appointment.BookingSource.ONLINE);
    }

    // ── HELPERS ───────────────────────────────────────────────────────────────

    private User user(Clinic clinic, String name, String email, User.Role role) {
        return User.builder().clinic(clinic).name(name)
                .email(email).password(encoder.encode(DEMO_PASSWORD))
                .role(role).build();
    }

    private Patient patient(Clinic clinic, String name, String phone, String email,
                             int year, int month, int day, String notes) {
        return Patient.builder().clinic(clinic).name(name).phone(phone)
                .email(email).birthDate(LocalDate.of(year, month, day))
                .notes(notes).build();
    }

    private Service service(Clinic clinic, String name, String desc, int duration, String price) {
        return Service.builder().clinic(clinic).name(name).description(desc)
                .durationMinutes(duration).price(new BigDecimal(price)).build();
    }

    private void avail(Professional prof, DayOfWeek day, String start, String end) {
        availabilityRepo.save(Availability.builder()
                .professional(prof).dayOfWeek(day)
                .startTime(LocalTime.parse(start)).endTime(LocalTime.parse(end)).build());
    }

    private void appt(Clinic clinic, Professional prof, Patient patient, Service service,
                      LocalDate date, String start, Appointment.Status status, Appointment.BookingSource source) {
        LocalTime startTime = LocalTime.parse(start);
        LocalTime endTime = startTime.plusMinutes(service.getDurationMinutes());
        appointmentRepo.save(Appointment.builder()
                .clinic(clinic).professional(prof).patient(patient).service(service)
                .appointmentDate(date).startTime(startTime).endTime(endTime)
                .status(status).source(source).build());
    }
}
