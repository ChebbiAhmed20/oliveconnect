package tn.oliveconnect.dto.auth;

public record AuthResponse(
        String token,
        String tokenType,
        long expiresInMs,
        UserSummaryResponse user
) {
}
