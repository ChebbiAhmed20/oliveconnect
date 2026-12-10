package tn.oliveconnect.dto.declaration;

import tn.oliveconnect.entity.DeclarationCollecte;
import tn.oliveconnect.entity.enums.StatutDeclaration;
import tn.oliveconnect.entity.enums.TypeDeclaration;

import java.time.Instant;
import java.util.List;

public record DeclarationResponse(
        String id,
        DeclarationCollecte.VergerRef verger,
        DeclarationCollecte.AgriculteurRef agriculteur,
        TypeDeclaration type,
        Double quantiteEstimee,
        Instant dateSouhaitee,
        StatutDeclaration statutActuel,
        List<DeclarationCollecte.StatutHistorique> historiqueStatuts
) {
    public static DeclarationResponse from(DeclarationCollecte d) {
        return new DeclarationResponse(
                d.getId(),
                d.getVerger(),
                d.getAgriculteur(),
                d.getType(),
                d.getQuantiteEstimee(),
                d.getDateSouhaitee(),
                d.getStatutActuel(),
                d.getHistoriqueStatuts()
        );
    }
}
