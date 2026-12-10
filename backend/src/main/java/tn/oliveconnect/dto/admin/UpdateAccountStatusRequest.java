package tn.oliveconnect.dto.admin;

import jakarta.validation.constraints.NotNull;
import tn.oliveconnect.entity.enums.StatutCompte;

public record UpdateAccountStatusRequest(
        @NotNull(message = "statutCompte is required")
        StatutCompte statutCompte
) {
}
