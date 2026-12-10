package tn.oliveconnect.service.kpi;

import org.springframework.stereotype.Component;
import tn.oliveconnect.entity.DeclarationCollecte;
import tn.oliveconnect.entity.Kpi;
import tn.oliveconnect.entity.enums.StatutDeclaration;
import tn.oliveconnect.entity.enums.TypeKPI;
import tn.oliveconnect.repository.DeclarationCollecteRepository;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Component
public class CalculDelaiStrategy implements CalculateurKpi {

    private final DeclarationCollecteRepository declRepo;

    public CalculDelaiStrategy(DeclarationCollecteRepository declRepo) {
        this.declRepo = declRepo;
    }

    @Override
    public TypeKPI getType() {
        return TypeKPI.DELAI_COLLECTE;
    }

    @Override
    public List<Kpi> compute(String periode) {
        List<Kpi> results = new ArrayList<>();
        for (DeclarationCollecte d : declRepo.findAll()) {
            Instant submitted = findStatusDate(d, StatutDeclaration.SOUMISE);
            Instant end = findStatusDate(d, StatutDeclaration.TERMINEE);
            if (end == null) {
                end = findStatusDate(d, StatutDeclaration.PLANIFIEE);
            }
            if (submitted == null || end == null || d.getVerger() == null) {
                continue;
            }
            double days = Math.max(0.1, Duration.between(submitted, end).toMinutes() / 1440.0);
            double rounded = Math.round(days * 100.0) / 100.0;

            Kpi kpi = new Kpi();
            kpi.setId("KPI_DELAI_" + d.getVerger().getId() + "_" + periode);
            kpi.setPeriode(periode);
            kpi.setTypeKPI(TypeKPI.DELAI_COLLECTE);
            kpi.setVerger(new Kpi.VergerRef(d.getVerger().getId(), d.getVerger().getNom()));
            kpi.setZone(d.getVerger().getZone());
            kpi.setValeur(rounded);
            kpi.setUnite("jours");
            results.add(kpi);
        }
        return results;
    }

    private Instant findStatusDate(DeclarationCollecte d, StatutDeclaration target) {
        return d.getHistoriqueStatuts().stream()
                .filter(h -> h.getStatut() == target)
                .map(DeclarationCollecte.StatutHistorique::getDate)
                .findFirst()
                .orElse(null);
    }
}
