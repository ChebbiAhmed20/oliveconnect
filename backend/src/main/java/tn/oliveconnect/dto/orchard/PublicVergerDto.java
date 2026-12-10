package tn.oliveconnect.dto.orchard;

import tn.oliveconnect.entity.enums.IndiceMaturite;
import tn.oliveconnect.entity.enums.StatutRecolte;

public record PublicVergerDto(
        String id,
        String nom,
        String zone,
        String variete,
        StatutRecolte statutRecolte,
        double longitude,
        double latitude,
        IndiceMaturite indiceMaturite,
        Double rendementKgHa
) {
}
