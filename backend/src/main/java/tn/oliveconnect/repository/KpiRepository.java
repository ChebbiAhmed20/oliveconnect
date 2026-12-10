package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.Kpi;
import tn.oliveconnect.entity.enums.TypeKPI;

import java.util.List;

public interface KpiRepository extends MongoRepository<Kpi, String> {
    List<Kpi> findByPeriodeAndTypeKPI(String periode, TypeKPI typeKPI);
    List<Kpi> findByPeriode(String periode);
}
