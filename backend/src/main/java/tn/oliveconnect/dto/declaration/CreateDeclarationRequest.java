package tn.oliveconnect.dto.declaration;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import tn.oliveconnect.entity.enums.IndiceMaturite;
import tn.oliveconnect.entity.enums.TypeDeclaration;

import java.time.Instant;

public record CreateDeclarationRequest(
        @NotBlank(message = "vergerId is required")
        String vergerId,

        TypeDeclaration type,

        @NotNull(message = "quantiteEstimee is required")
        @DecimalMin(value = "1.0", message = "quantiteEstimee must be > 0")
        Double quantiteEstimee,

        Instant dateSouhaitee,

        IndiceMaturite signalementMaturite
) {
}
