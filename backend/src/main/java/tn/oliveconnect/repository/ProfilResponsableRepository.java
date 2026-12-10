package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.ProfilResponsable;

import java.util.Optional;

public interface ProfilResponsableRepository extends MongoRepository<ProfilResponsable, String> {
    Optional<ProfilResponsable> findByUtilisateurId(String utilisateurId);
}
