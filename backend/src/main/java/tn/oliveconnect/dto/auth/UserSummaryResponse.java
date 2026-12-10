package tn.oliveconnect.dto.auth;

import com.fasterxml.jackson.annotation.JsonInclude;
import tn.oliveconnect.entity.enums.Role;
import tn.oliveconnect.entity.enums.StatutCompte;
import tn.oliveconnect.entity.enums.TypeResponsable;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record UserSummaryResponse(
        String id,
        String nomComplet,
        String email,
        Role role,
        StatutCompte statutCompte,
        TypeResponsable typeResponsable,
        String region,
        String zoneAffectee,
        String numeroAdherent
) {
}
