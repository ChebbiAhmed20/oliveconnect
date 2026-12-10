package tn.oliveconnect.service.kpi;

import org.springframework.stereotype.Component;
import tn.oliveconnect.entity.Kpi;
import tn.oliveconnect.entity.ReceptionPressoir;
import tn.oliveconnect.entity.Tournee;
import tn.oliveconnect.entity.enums.TypeKPI;
import tn.oliveconnect.repository.ReceptionPressoirRepository;
import tn.oliveconnect.repository.TourneeRepository;

import java.util.ArrayList;
import java.util.List;

@Component
public class CalculRemplissageStrategy implements CalculateurKpi {

    private final TourneeRepository tourneeRepo;
    private final ReceptionPressoirRepository receptionRepo;

    public CalculRemplissageStrategy(TourneeRepository tourneeRepo,
                                     ReceptionPressoirRepository receptionRepo) {
        this.tourneeRepo = tourneeRepo;
        this.receptionRepo = receptionRepo;
    }

    @Override
    public TypeKPI getType() {
        return TypeKPI.TAUX_REMPLISSAGE;
    }

    @Override
    public List<Kpi> compute(String periode) {
        List<Kpi> results = new ArrayList<>();
        for (Tournee t : tourneeRepo.findAll()) {
            double capacity = t.getCapaciteTotale();
            if (capacity <= 0 || t.getVergerConcerne() == null) {
                continue;
            }
            double weighed = receptionRepo.findByTourneeId(t.getId()).stream()
                    .mapToDouble(r -> r.getPoidsTotalKg() != null ? r.getPoidsTotalKg() : 0.0)
                    .sum();
            if (weighed <= 0) {
                continue;
            }
            double pct = Math.min(100.0, Math.round((weighed / capacity) * 1000.0) / 10.0);

            Kpi kpi = new Kpi();
            kpi.setId("KPI_REMPLISSAGE_" + t.getVergerConcerne().getId() + "_" + periode);
            kpi.setPeriode(periode);
            kpi.setTypeKPI(TypeKPI.TAUX_REMPLISSAGE);
            kpi.setVerger(new Kpi.VergerRef(t.getVergerConcerne().getId(), t.getVergerConcerne().getNom()));
            kpi.setZone("Sfax");
            kpi.setValeur(pct);
            kpi.setUnite("%");
            results.add(kpi);
        }
        return results;
    }
}
