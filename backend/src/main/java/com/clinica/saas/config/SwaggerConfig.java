package com.clinica.saas.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import io.swagger.v3.oas.models.tags.Tag;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class SwaggerConfig {

    @Value("${server.port:8080}")
    private String port;

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Clinica SaaS API")
                        .version("1.0.0")
                        .description("""
                                ## Sistema de agendamento online multi-tenant para clínicas e consultórios
                                
                                ### Autenticação
                                A maioria dos endpoints requer um **JWT Bearer Token**.
                                Use o endpoint `/api/auth/login` para obter o token e clique em **Authorize** acima.
                                
                                ### Multi-tenant
                                Cada clínica tem seu próprio espaço isolado. O token JWT identifica o tenant 
                                automaticamente — você não precisa passar o `clinicId` manualmente.
                                
                                ### API Pública
                                Os endpoints `/api/public/{slug}/**` **não requerem autenticação** e são usados 
                                pelos pacientes para agendar consultas online.
                                
                                ### Credenciais de demonstração
                                - **Slug:** `clinica-bem-estar`
                                - **Email:** `admin@bem-estar.com`
                                - **Senha:** `Demo@123`
                                """)
                        .contact(new Contact()
                                .name("Suporte Clinica SaaS")
                                .email("suporte@clinicasaas.com.br"))
                        .license(new License()
                                .name("MIT")
                                .url("https://opensource.org/licenses/MIT")))

                .servers(List.of(
                        new Server().url("http://localhost:" + port).description("Desenvolvimento local"),
                        new Server().url("https://clinica-saas.up.railway.app").description("Produção")
                ))

                // Esquema de autenticação JWT
                .components(new Components()
                        .addSecuritySchemes("bearerAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Informe o token JWT obtido no endpoint /api/auth/login")))

                // Aplica JWT por padrão em todos os endpoints (exceto os públicos anotados)
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))

                // Tags organizadas por domínio
                .tags(List.of(
                        new Tag().name("Autenticação")
                                .description("Registro de clínica e login"),
                        new Tag().name("Agendamentos")
                                .description("Gestão de consultas — criação, atualização de status e cancelamento"),
                        new Tag().name("Profissionais")
                                .description("Cadastro de profissionais e configuração de disponibilidade semanal"),
                        new Tag().name("Pacientes")
                                .description("Cadastro e busca de pacientes da clínica"),
                        new Tag().name("Serviços")
                                .description("Catálogo de serviços com preço e duração"),
                        new Tag().name("Clínica")
                                .description("Configurações da clínica"),
                        new Tag().name("Dashboard")
                                .description("Estatísticas e resumo do dia"),
                        new Tag().name("Público — Agendamento Online")
                                .description("Endpoints sem autenticação usados pelos pacientes para agendar consultas. " +
                                             "Acesse via `/api/public/{slug}/...`"),
                        new Tag().name("Health")
                                .description("Status da aplicação")
                ));
    }
}
