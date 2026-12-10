package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.Utilisateur;

import java.util.Optional;

public interface UtilisateurRepository extends MongoRepository<Utilisateur, String> {
    Optional<Utilisateur> findByEmail(String email);
    boolean existsByEmail(String email);
}
