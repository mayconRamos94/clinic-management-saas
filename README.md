# 🏥 Clinica SaaS — Sistema de Agendamento Online Multi-tenant

Sistema completo de agendamento online para clínicas e consultórios.
Backend Java + Spring Boot · Frontend React · App Mobile React Native · Multi-tenant SaaS.

**[→ Demo web (painel)](https://clinica-saas.netlify.app)** &nbsp;|&nbsp;
**[→ Agendamento público](https://clinica-saas.netlify.app/agendar/clinica-bem-estar)** &nbsp;|&nbsp;
**[→ API Health](https://clinica-saas.up.railway.app/health)**

---

## Sobre o projeto

Clínicas e consultórios pequenos perdem pacientes todos os dias porque o processo de agendamento depende de ligação ou WhatsApp manual. Este sistema resolve isso com um **link público de agendamento** que o paciente usa a qualquer hora, sem criar conta — e a clínica gerencia tudo pelo painel web ou pelo app mobile.

O diferencial técnico é a **arquitetura multi-tenant**: cada clínica que se cadastra tem seu próprio espaço completamente isolado. Os dados de uma clínica nunca cruzam com os de outra, mesmo compartilhando a mesma infraestrutura.

---

## Funcionalidades

### Painel da clínica (web)
- Dashboard com consultas do dia, agendadas, pacientes e badge online/manual
- Agenda diária com avanço de status: Agendado → Confirmado → Realizado
- Novo agendamento com seleção de profissional, serviço e horário disponível em tempo real
- Cadastro de pacientes com histórico e observações clínicas
- Cadastro de profissionais com disponibilidade semanal e cor na agenda
- Catálogo de serviços com duração e preço
- Configurações da clínica com link público de agendamento

### Link público de agendamento (sem login)
Fluxo guiado em 5 passos:
1. Escolhe o profissional
2. Escolhe o serviço
3. Escolhe a data (carrossel dos próximos 14 dias)
4. Escolhe o horário disponível (calculado em tempo real)
5. Preenche nome e telefone → confirmado

O paciente não precisa criar conta. Se já existe no sistema pelo telefone, o cadastro é reutilizado automaticamente.

### App mobile (iOS e Android)
- Dashboard com resumo do dia e próximos agendamentos
- Agenda diária com avanço de status nativo (Alert com confirmação)
- Lista de pacientes com busca em tempo real
- Perfil da clínica com link de agendamento

### Multi-tenant SaaS
- Cada clínica cria sua conta com slug único (ex: `/agendar/clinica-dra-ana`)
- Login exige slug + email + senha — mesmo email pode existir em clínicas diferentes
- `TenantContext` via `ThreadLocal` garante isolamento total por requisição
- Dois perfis: Admin (acesso total) e Recepcionista

---

## Stack técnica

| Camada        | Tecnologia                                          |
|---------------|-----------------------------------------------------|
| Backend       | Java 21 + Spring Boot 3.2                           |
| Segurança     | Spring Security + JWT (jjwt 0.12)                   |
| Banco         | PostgreSQL (prod) / H2 in-memory (demo)             |
| ORM           | Spring Data JPA + Hibernate                         |
| Validação     | Jakarta Validation (Bean Validation)                |
| Frontend      | React 18 + Vite                                     |
| Roteamento    | React Router v6                                     |
| HTTP client   | Axios com interceptor de auth e auto-logout 401     |
| Datas         | date-fns com locale pt-BR                           |
| Mobile        | React Native + Expo                                 |
| Navegação     | React Navigation (Stack + Bottom Tabs)              |
| Storage móvel | AsyncStorage (token persistente)                    |
| Deploy BE     | Railway                                             |
| Deploy FE     | Netlify                                             |

---

## Arquitetura

### Multi-tenancy — como funciona

```
POST /api/auth/login  { clinicSlug, email, password }
                              │
              Resolve clínica pelo slug
                              │
              Valida email + senha dentro do tenant
                              │
              JWT gerado com: { userId, role, tenantId }
                              │
              Todas as requisições seguintes:
              JwtAuthFilter → TenantContext.set(tenantId)
                              │
              Services chamam TenantContext.get()
              Repositories filtram por clinicId automaticamente
                              │
              JwtAuthFilter → TenantContext.clear() (sempre)
```

O `TenantContext` usa `ThreadLocal<UUID>`. Isso significa que, mesmo em ambiente com pool de threads, o contexto nunca vaza entre requisições. O `clear()` no bloco `finally` garante isso.

### Cálculo de slots disponíveis

```
GET /api/public/{slug}/slots?professionalId=...&date=...&duration=50

SlotService:
  1. Busca blocos de disponibilidade do profissional para o dia da semana
  2. Divide cada bloco em fatias de N minutos (duração do serviço)
  3. Remove slots que colidem com agendamentos existentes (status ≠ CANCELLED/NO_SHOW)
  4. Marca slots no passado como indisponíveis (hoje + 30min de antecedência)
  5. Retorna lista com { startTime, endTime, available }
```

### Detecção de conflito

Query JPQL antes de qualquer `save()`:
```sql
SELECT COUNT(a) > 0 FROM Appointment a
WHERE a.professional.id = :professionalId
AND a.appointmentDate = :date
AND a.status NOT IN ('CANCELLED', 'NO_SHOW')
AND a.startTime < :endTime
AND a.endTime > :startTime
```
Impossível ter dois pacientes no mesmo profissional no mesmo horário.

---

## Estrutura do projeto

```
clinica-saas/
├── backend/                              ← Spring Boot
│   └── src/main/java/com/clinica/saas/
│       ├── domain/                       ← Entities JPA
│       │   ├── Clinic.java               ← Tenant raiz
│       │   ├── User.java                 ← Roles: ADMIN, RECEPTIONIST, PROFESSIONAL
│       │   ├── Professional.java
│       │   ├── Service.java
│       │   ├── Availability.java         ← Disponibilidade semanal
│       │   ├── Patient.java
│       │   └── Appointment.java          ← Status + BookingSource
│       ├── security/
│       │   ├── JwtService.java           ← Token com tenantId embutido
│       │   ├── JwtAuthFilter.java        ← Popula TenantContext por requisição
│       │   └── TenantContext.java        ← ThreadLocal<UUID>
│       ├── service/
│       │   ├── SlotService.java          ← Algoritmo de slots disponíveis
│       │   ├── AppointmentService.java   ← CRUD + conflict detection + public booking
│       │   ├── AuthService.java          ← Register + Login multi-tenant
│       │   ├── ProfessionalService.java
│       │   ├── PatientService.java
│       │   ├── DashboardService.java
│       │   └── ClinicService.java
│       ├── controller/
│       │   ├── PublicController.java     ← /api/public/{slug}/** sem auth
│       │   ├── AppointmentController.java
│       │   ├── ProfessionalController.java
│       │   ├── AuthController.java
│       │   └── InternalControllers.java
│       ├── repository/                   ← Queries tenant-scoped
│       ├── dto/DTOs.java
│       ├── DemoDataSeeder.java           ← Seed rico com dados realistas
│       └── ClinicaSaasApplication.java
│
├── frontend/                             ← React + Vite
│   └── src/
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── Agenda.jsx                ← + NewAppointmentModal
│       │   ├── InternalPages.jsx         ← Patients, Professionals, Services
│       │   ├── Settings.jsx
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   └── public/PublicBooking.jsx  ← 5 passos, sem login
│       ├── components/
│       │   ├── ui/index.jsx              ← StatusBadge, Card, Button, Input
│       │   ├── layout/Sidebar.jsx
│       │   └── NewAppointmentModal.jsx
│       ├── context/AuthContext.jsx
│       └── services/api.js               ← Axios + interceptor 401
│
└── mobile/                               ← React Native + Expo
    └── src/
        ├── screens/
        │   ├── DashboardScreen.js
        │   ├── AgendaScreen.js           ← Avanço de status com Alert nativo
        │   ├── PatientsScreen.js
        │   ├── ProfileScreen.js
        │   └── auth/LoginScreen.js
        ├── components/index.js           ← StatusBadge, Card, Button, StatCard
        ├── context/AuthContext.js        ← AsyncStorage para persistência
        ├── services/api.js
        └── theme/index.js                ← Design tokens compartilhados
```

---

## Rodando localmente

### Pré-requisitos
- Java 21+
- Node.js 18+
- PostgreSQL (opcional — o perfil `demo` usa H2 in-memory)

### Backend

```bash
cd backend
cp .env.example .env
# SPRING_PROFILE=demo  →  H2 in-memory, seed automático

mvn spring-boot:run
# → http://localhost:8080
# → H2 console: http://localhost:8080/h2-console
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# VITE_API_URL=http://localhost:8080/api

npm run dev
# → http://localhost:5173
```

### Mobile

```bash
cd mobile
npm install
cp .env.example .env
# EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:8080/api
# (use IP da rede local, não localhost, para o celular acessar)

npx expo start
# Escaneia o QR code com o app Expo Go (iOS ou Android)
```

### Credenciais de demo

| Clínica          | Slug                  | Email                    | Senha      | Especialidade   |
|------------------|-----------------------|--------------------------|------------|-----------------|
| Psicologia       | `clinica-bem-estar`   | `admin@bem-estar.com`    | `Demo@123` | Psicologia      |
| Recepcionista    | `clinica-bem-estar`   | `recepcao@bem-estar.com` | `Demo@123` | —               |
| Dermatologia     | `dermacare`           | `admin@dermacare.com`    | `Demo@123` | Dermatologia    |

---

## Deploy em produção

### Backend → Railway

1. [railway.app](https://railway.app) → New Project → GitHub Repo
2. Adicione plugin **PostgreSQL** — o Railway injeta `DATABASE_URL` automaticamente
3. Variáveis de ambiente:

```env
SPRING_PROFILE=prod
JWT_SECRET=<openssl rand -base64 32>
DEMO_SEED=true
FRONTEND_URL=https://seu-app.netlify.app
```

### Frontend → Netlify

1. [netlify.com](https://netlify.com) → New site → GitHub
2. Build command: `npm run build` | Publish directory: `dist`
3. Variável:

```env
VITE_API_URL=https://seu-backend.up.railway.app/api
```

### Mobile → Expo Go (demo) ou build nativo

```bash
# Para demonstração — pacote Expo Go
npx expo start

# Para produção — build nativo
npx expo build:android
npx expo build:ios
```

---

## API — Endpoints principais

### Públicos (sem autenticação)

| Método | Endpoint                                 | Descrição                        |
|--------|------------------------------------------|----------------------------------|
| POST   | `/api/auth/register`                     | Cadastrar nova clínica           |
| POST   | `/api/auth/login`                        | Login com slug + email + senha   |
| GET    | `/api/public/{slug}`                     | Info pública da clínica          |
| GET    | `/api/public/{slug}/professionals`       | Profissionais disponíveis        |
| GET    | `/api/public/{slug}/services`            | Serviços oferecidos              |
| GET    | `/api/public/{slug}/slots`               | Horários disponíveis             |
| POST   | `/api/public/{slug}/book`                | Agendar consulta (sem conta)     |

### Internos (requer JWT)

| Método | Endpoint                                | Descrição                        |
|--------|-----------------------------------------|----------------------------------|
| GET    | `/api/dashboard`                        | Stats + agenda do dia            |
| GET    | `/api/appointments?date=`               | Agenda por data                  |
| POST   | `/api/appointments`                     | Novo agendamento                 |
| PATCH  | `/api/appointments/{id}/status`         | Atualizar status                 |
| GET    | `/api/professionals/{id}/slots`         | Slots (uso interno)              |
| PUT    | `/api/professionals/{id}/availability`  | Definir disponibilidade semanal  |
| GET    | `/api/patients?search=`                 | Buscar pacientes                 |
| GET    | `/api/services`                         | Catálogo de serviços             |
| PATCH  | `/api/clinic`                           | Atualizar dados da clínica       |

---

## Extensões naturais para um cliente real

Este projeto foi construído para ser estendido. Em um contrato real, os próximos passos seriam:

- **Notificação por WhatsApp** ao paciente quando o agendamento é confirmado (Evolution API ou Twilio)
- **Lembretes automáticos** 24h antes da consulta
- **Prontuário eletrônico** básico com histórico por paciente
- **Relatório financeiro** por período com exportação PDF
- **Pagamento online** com Mercado Pago para confirmar o agendamento
- **Multi-unidades** — uma clínica com várias sedes

---

## Números do projeto

| Camada   | Arquivos | Linhas de código |
|----------|----------|------------------|
| Backend  | 36       | ~2.400           |
| Frontend | 15       | ~1.530           |
| Mobile   | 9        | ~790             |
| **Total**| **60**   | **~4.720**       |

---

## Licença

MIT — use à vontade para estudo e portfólio.
