package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.Verger;
import tn.oliveconnect.entity.enums.StatutRecolte;

import java.util.List;

public interface VergerRepository extends MongoRepository<Verger, String> {
    List<Verger> findByAgriculteurId(String agriculteurId);
    List<Verger> findByZoneAndStatutRecolte(String zone, StatutRecolte statutRecolte);
}
