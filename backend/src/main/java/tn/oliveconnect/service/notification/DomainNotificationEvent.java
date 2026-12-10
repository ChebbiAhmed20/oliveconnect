package tn.oliveconnect.service.notification;

public record DomainNotificationEvent(
        String destinataireId,
        String type,
        String message,
        String refType,
        String refId
) {
}
