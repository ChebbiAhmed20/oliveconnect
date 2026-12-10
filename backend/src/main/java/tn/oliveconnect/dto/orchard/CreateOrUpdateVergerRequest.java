package tn.oliveconnect.dto.orchard;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import tn.oliveconnect.entity.enums.StatutRecolte;

public record CreateOrUpdateVergerRequest(
        @NotBlank(message = "nom is required")
        String nom,

        @NotBlank(message = "zone is required")
        String zone,

        @NotBlank(message = "variete is required")
        String variete,

        @NotNull(message = "longitude is required")
        @DecimalMin(value = "-180.0", message = "longitude must be >= -180")
        @DecimalMax(value = "180.0", message = "longitude must be <= 180")
        Double longitude,

        @NotNull(message = "latitude is required")
        @DecimalMin(value = "-90.0", message = "latitude must be >= -90")
        @DecimalMax(value = "90.0", message = "latitude must be <= 90")
        Double latitude,

        StatutRecolte statutRecolte,

        @DecimalMin(value = "0.0", message = "rendementKgHa must be >= 0")
        Double rendementKgHa,

        String qualite
) {
}
