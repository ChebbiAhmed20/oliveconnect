package tn.oliveconnect.service.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import tn.oliveconnect.entity.Notification;
import tn.oliveconnect.exception.ApiException;
import tn.oliveconnect.repository.NotificationRepository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Observer pattern: listens to domain events decoupled from declaration/tour transactions.
 * Failures never abort the business flow; they are persisted with statutEnvoi=ECHEC and replayed.
 */
@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepo;

    public NotificationService(NotificationRepository notificationRepo) {
        this.notificationRepo = notificationRepo;
    }

    @EventListener
    public void onDomainEvent(DomainNotificationEvent event) {
        Notification n = new Notification();
        n.setId("NOTIF_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        n.setDestinataireId(event.destinataireId());
        n.setType(event.type());
        n.setMessage(event.message());
        n.setReference(new Notification.Reference(event.refType(), event.refId()));
        n.setCanal("IN_APP");
        n.setTentatives(1);
        n.setLue(false);
        n.setDateCreation(Instant.now());
        try {
            if (event.destinataireId() == null || event.destinataireId().isBlank()) {
                throw new IllegalStateException("Missing destinataireId");
            }
            n.setStatutEnvoi("ENVOYEE");
            notificationRepo.save(n);
            log.info("Notification {} sent type={} to={} ref={}:{}",
                    n.getId(), n.getType(), n.getDestinataireId(), event.refType(), event.refId());
        } catch (Exception ex) {
            n.setStatutEnvoi("ECHEC");
            notificationRepo.save(n);
            log.warn("Notification {} failed (statutEnvoi=ECHEC) type={} reason={}",
                    n.getId(), n.getType(), ex.getMessage());
        }
    }

    public List<Notification> listForUser(String userId) {
        return notificationRepo.findByDestinataireIdOrderByDateCreationDesc(userId);
    }

    public Notification markRead(String id, String userId) {
        Notification n = notificationRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found: " + id));
        if (!userId.equals(n.getDestinataireId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Cannot mark another user's notification as read");
        }
        n.setLue(true);
        return notificationRepo.save(n);
    }

    public int replayFailed() {
        List<Notification> failed = notificationRepo.findByStatutEnvoi("ECHEC");
        int replayed = 0;
        for (Notification n : failed) {
            n.setTentatives(n.getTentatives() + 1);
            if (n.getDestinataireId() != null && !n.getDestinataireId().isBlank()) {
                n.setStatutEnvoi("ENVOYEE");
                replayed++;
                log.info("Notification {} replayed successfully (tentatives={})", n.getId(), n.getTentatives());
            } else {
                log.warn("Notification {} replay still ECHEC (missing destinataireId)", n.getId());
            }
            notificationRepo.save(n);
        }
        return replayed;
    }
}
