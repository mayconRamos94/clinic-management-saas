package com.clinica.saas.security;

import java.util.UUID;

/**
 * Guarda o tenantId do usuário logado no contexto da thread atual.
 *
 * Fluxo:
 *   1. JwtAuthFilter lê o token → extrai tenantId → TenantContext.set(tenantId)
 *   2. Services chamam TenantContext.get() para filtrar dados da clínica correta
 *   3. JwtAuthFilter faz TenantContext.clear() ao final da request
 *
 * Isso garante que um usuário da Clínica A NUNCA veja dados da Clínica B,
 * mesmo que esqueçamos de filtrar explicitamente em alguma query.
 */
public class TenantContext {

    private static final ThreadLocal<UUID> CURRENT_TENANT = new ThreadLocal<>();

    public static void set(UUID tenantId) {
        CURRENT_TENANT.set(tenantId);
    }

    public static UUID get() {
        UUID tenantId = CURRENT_TENANT.get();
        if (tenantId == null) {
            throw new IllegalStateException(
                "TenantContext vazio — endpoint requer autenticação"
            );
        }
        return tenantId;
    }

    public static UUID getOrNull() {
        return CURRENT_TENANT.get();
    }

    public static void clear() {
        CURRENT_TENANT.remove();
    }
}
