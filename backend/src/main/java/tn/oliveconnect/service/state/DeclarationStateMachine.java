package tn.oliveconnect.service.state;

import org.springframework.http.HttpStatus;
import tn.oliveconnect.entity.DeclarationCollecte;
import tn.oliveconnect.entity.enums.StatutDeclaration;
import tn.oliveconnect.exception.ApiException;

import java.time.Instant;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

/**
 * State pattern for DeclarationCollecte lifecycle transitions (RG-02, RG-03).
 */
public final class DeclarationStateMachine {

    private static final Map<StatutDeclaration, Set<StatutDeclaration>> ALLOWED = new EnumMap<>(StatutDeclaration.class);

    static {
        ALLOWED.put(StatutDeclaration.SOUMISE, EnumSet.of(
                StatutDeclaration.VALIDEE, StatutDeclaration.REFUSEE, StatutDeclaration.ANNULEE));
        ALLOWED.put(StatutDeclaration.VALIDEE, EnumSet.of(
                StatutDeclaration.PLANIFIEE, StatutDeclaration.ANNULEE));
        ALLOWED.put(StatutDeclaration.PLANIFIEE, EnumSet.of(
                StatutDeclaration.EN_COURS, StatutDeclaration.ANNULEE));
        ALLOWED.put(StatutDeclaration.EN_COURS, EnumSet.of(StatutDeclaration.TERMINEE));
        ALLOWED.put(StatutDeclaration.TERMINEE, EnumSet.noneOf(StatutDeclaration.class));
        ALLOWED.put(StatutDeclaration.REFUSEE, EnumSet.noneOf(StatutDeclaration.class));
        ALLOWED.put(StatutDeclaration.ANNULEE, EnumSet.noneOf(StatutDeclaration.class));
    }

    private DeclarationStateMachine() {
    }

    public static void transition(DeclarationCollecte decl, StatutDeclaration target) {
        StatutDeclaration current = decl.getStatutActuel();
        if (current == StatutDeclaration.EN_COURS && target == StatutDeclaration.ANNULEE) {
            throw new ApiException(HttpStatus.CONFLICT, "RG-02",
                    "Cannot cancel declaration " + decl.getId() + " while tour is EN_COURS");
        }
        Set<StatutDeclaration> nextSet = ALLOWED.getOrDefault(current, Set.of());
        if (!nextSet.contains(target)) {
            throw new ApiException(HttpStatus.CONFLICT, "RG-03",
                    "Invalid declaration transition " + current + " -> " + target + " for " + decl.getId());
        }
        decl.setStatutActuel(target);
        decl.getHistoriqueStatuts().add(new DeclarationCollecte.StatutHistorique(target, Instant.now()));
    }

    public static void assertModifiableByFarmer(DeclarationCollecte decl) {
        if (decl.getStatutActuel() == StatutDeclaration.EN_COURS) {
            throw new ApiException(HttpStatus.CONFLICT, "RG-02",
                    "Cannot modify declaration " + decl.getId() + " while tour is EN_COURS");
        }
        if (decl.getStatutActuel() == StatutDeclaration.TERMINEE
                || decl.getStatutActuel() == StatutDeclaration.REFUSEE
                || decl.getStatutActuel() == StatutDeclaration.ANNULEE) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Declaration " + decl.getId() + " is in terminal status " + decl.getStatutActuel());
        }
    }
}
