package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.Tournee;
import tn.oliveconnect.entity.enums.StatutTournee;

import java.util.List;

public interface TourneeRepository extends MongoRepository<Tournee, String> {
    List<Tournee> findByChefEquipeId(String chefEquipeId);
    List<Tournee> findByStatutIn(List<StatutTournee> statuts);
    List<Tournee> findByDeclarationId(String declarationId);
}
