package tn.oliveconnect.dto.press;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreatePressReceptionRequest(
        @NotBlank(message = "tourneeId is required")
        String tourneeId,

        @NotNull(message = "poidsTotalKg is required")
        @DecimalMin(value = "1.0", message = "poidsTotalKg must be > 0")
        Double poidsTotalKg,

        @NotBlank(message = "qualite is required")
        String qualite
) {
}
