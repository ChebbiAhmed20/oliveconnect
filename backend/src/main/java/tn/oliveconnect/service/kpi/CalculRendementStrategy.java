package tn.oliveconnect.service.kpi;

import org.springframework.stereotype.Component;
import tn.oliveconnect.entity.Kpi;
import tn.oliveconnect.entity.Verger;
import tn.oliveconnect.entity.enums.StatutRecolte;
import tn.oliveconnect.entity.enums.TypeKPI;
import tn.oliveconnect.repository.VergerRepository;

import java.util.ArrayList;
import java.util.List;

@Component
public class CalculRendementStrategy implements CalculateurKpi {

    private final VergerRepository vergerRepo;

    public CalculRendementStrategy(VergerRepository vergerRepo) {
        this.vergerRepo = vergerRepo;
    }

    @Override
    public TypeKPI getType() {
        return TypeKPI.RENDEMENT;
    }

    @Override
    public List<Kpi> compute(String periode) {
        List<Kpi> results = new ArrayList<>();
        for (Verger v : vergerRepo.findAll()) {
            if (v.getStatutRecolte() == StatutRecolte.ARCHIVE || v.getRendementActuel() == null) {
                continue;
            }
            Kpi kpi = new Kpi();
            kpi.setId("KPI_RENDEMENT_" + v.getId() + "_" + periode);
            kpi.setPeriode(periode);
            kpi.setTypeKPI(TypeKPI.RENDEMENT);
            kpi.setVerger(new Kpi.VergerRef(v.getId(), v.getNom()));
            kpi.setZone(v.getZone());
            kpi.setValeur(v.getRendementActuel().getKgHa());
            kpi.setUnite("kg/ha");
            results.add(kpi);
        }
        return results;
    }
}
