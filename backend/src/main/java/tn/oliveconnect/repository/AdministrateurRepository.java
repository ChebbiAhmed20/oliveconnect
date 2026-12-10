package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.Administrateur;

import java.util.Optional;

public interface AdministrateurRepository extends MongoRepository<Administrateur, String> {
    Optional<Administrateur> findByUtilisateurId(String utilisateurId);
}
