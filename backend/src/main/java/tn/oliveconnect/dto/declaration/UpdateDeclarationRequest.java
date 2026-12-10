package tn.oliveconnect.dto.declaration;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import tn.oliveconnect.entity.enums.TypeDeclaration;

import java.time.Instant;

public record UpdateDeclarationRequest(
        TypeDeclaration type,

        @NotNull(message = "quantiteEstimee is required")
        @DecimalMin(value = "1.0", message = "quantiteEstimee must be > 0")
        Double quantiteEstimee,

        Instant dateSouhaitee
) {
}
