package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.Ressource;
import tn.oliveconnect.entity.enums.StatutRessource;
import tn.oliveconnect.entity.enums.TypeRessource;

import java.util.List;

public interface RessourceRepository extends MongoRepository<Ressource, String> {
    List<Ressource> findByTypeAndStatut(TypeRessource type, StatutRessource statut);
    List<Ressource> findByStatut(StatutRessource statut);
}
