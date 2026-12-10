package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.DeclarationCollecte;
import tn.oliveconnect.entity.enums.StatutDeclaration;

import java.util.List;

public interface DeclarationCollecteRepository extends MongoRepository<DeclarationCollecte, String> {
    List<DeclarationCollecte> findByAgriculteurId(String agriculteurId);
    List<DeclarationCollecte> findByStatutActuel(StatutDeclaration statutActuel);
}
