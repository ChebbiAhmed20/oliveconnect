package tn.oliveconnect.service.kpi;

import tn.oliveconnect.entity.Kpi;
import tn.oliveconnect.entity.enums.TypeKPI;

import java.util.List;

/**
 * Strategy pattern for KPI batch calculators (report §7, RG-07).
 */
public interface CalculateurKpi {
    TypeKPI getType();
    List<Kpi> compute(String periode);
}
