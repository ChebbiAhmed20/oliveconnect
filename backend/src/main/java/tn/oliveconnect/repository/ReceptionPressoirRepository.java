package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.ReceptionPressoir;

import java.util.List;

public interface ReceptionPressoirRepository extends MongoRepository<ReceptionPressoir, String> {
    List<ReceptionPressoir> findByTourneeId(String tourneeId);
}
