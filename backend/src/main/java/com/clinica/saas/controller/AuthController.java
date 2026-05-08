package com.clinica.saas.controller;

import com.clinica.saas.dto.AuthDTO;
import com.clinica.saas.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Autenticação")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @SecurityRequirements  // endpoint público — sem JWT
    @Operation(
        summary = "Registrar nova clínica",
        description = """
            Cria uma nova clínica (tenant) no sistema junto com o usuário administrador.
            O `slug` informado será usado na URL pública de agendamento:
            `https://sua-api.com/api/public/{slug}/book`
            """,
        responses = {
            @ApiResponse(responseCode = "201", description = "Clínica criada com sucesso"),
            @ApiResponse(responseCode = "400", description = "Dados inválidos ou slug já em uso",
                content = @Content(examples = @ExampleObject(value = """
                    {"error": "Slug 'clinica-dra-ana' já está em uso"}
                    """)))
        }
    )
    public ResponseEntity<AuthDTO.AuthResponse> register(@Valid @RequestBody AuthDTO.RegisterRequest req) {
        return ResponseEntity.status(201).body(authService.register(req));
    }

    @PostMapping("/login")
    @SecurityRequirements  // endpoint público — sem JWT
    @Operation(
        summary = "Login",
        description = """
            Autentica um usuário dentro de uma clínica específica.
            O `clinicSlug` identifica o tenant — o mesmo email pode existir em clínicas diferentes.
            
            **Credenciais de demonstração:**
            - slug: `clinica-bem-estar` | email: `admin@bem-estar.com` | senha: `Demo@123`
            - slug: `dermacare` | email: `admin@dermacare.com` | senha: `Demo@123`
            """,
        responses = {
            @ApiResponse(responseCode = "200", description = "Token JWT gerado"),
            @ApiResponse(responseCode = "401", description = "Credenciais inválidas")
        }
    )
    public ResponseEntity<AuthDTO.AuthResponse> login(@Valid @RequestBody AuthDTO.LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }
}
