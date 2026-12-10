package tn.oliveconnect.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import tn.oliveconnect.entity.Notification;

import java.util.List;

public interface NotificationRepository extends MongoRepository<Notification, String> {
    List<Notification> findByDestinataireIdOrderByDateCreationDesc(String destinataireId);
    List<Notification> findByStatutEnvoi(String statutEnvoi);
}
