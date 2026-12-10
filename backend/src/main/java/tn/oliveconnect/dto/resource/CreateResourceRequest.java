package tn.oliveconnect.dto.resource;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import tn.oliveconnect.entity.enums.StatutRessource;
import tn.oliveconnect.entity.enums.TypeRessource;

public record CreateResourceRequest(
        @NotNull(message = "type is required")
        TypeRessource type,

        @NotBlank(message = "nom is required")
        String nom,

        @DecimalMin(value = "0.0", message = "capacite must be >= 0")
        Double capacite,

        StatutRessource statut,
        String nomEntrepot
) {
}
