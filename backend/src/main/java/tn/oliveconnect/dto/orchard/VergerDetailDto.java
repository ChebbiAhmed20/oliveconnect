package tn.oliveconnect.dto.orchard;

import tn.oliveconnect.entity.Verger;
import tn.oliveconnect.entity.enums.StatutRecolte;

import java.util.List;

public record VergerDetailDto(
        String id,
        String nom,
        String zone,
        String variete,
        double longitude,
        double latitude,
        String agriculteurId,
        StatutRecolte statutRecolte,
        Verger.Maturite derniereMaturite,
        Verger.Rendement rendementActuel,
        List<Verger.HistoriqueCollecte> historique
) {
}
