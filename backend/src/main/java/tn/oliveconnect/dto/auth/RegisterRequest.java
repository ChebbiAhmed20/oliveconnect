package tn.oliveconnect.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import tn.oliveconnect.entity.enums.Role;
import tn.oliveconnect.entity.enums.TypeResponsable;

public record RegisterRequest(
        @NotBlank(message = "nomComplet is required")
        @Size(min = 2, max = 100, message = "nomComplet must be between 2 and 100 characters")
        String nomComplet,

        @NotBlank(message = "email is required")
        @Email(message = "email must be valid")
        String email,

        @NotBlank(message = "password is required")
        @Size(min = 6, max = 100, message = "password must be at least 6 characters")
        String password,

        @NotNull(message = "role is required")
        Role role,

        TypeResponsable typeResponsable,
        String region,
        String zoneAffectee
) {
}
