package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.ProfilAgriculteur;

import java.util.Optional;

public interface ProfilAgriculteurRepository extends MongoRepository<ProfilAgriculteur, String> {
    Optional<ProfilAgriculteur> findByUtilisateurId(String utilisateurId);
}
