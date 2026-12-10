package tn.oliveconnect.dto.tour;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public record PlanTourRequest(
        @NotBlank(message = "declarationId is required")
        String declarationId,

        @NotNull(message = "dateDebut is required")
        Instant dateDebut,

        Instant dateFin,

        String chefEquipeId,

        @NotEmpty(message = "ressourceIds must not be empty")
        List<String> ressourceIds
) {
}
