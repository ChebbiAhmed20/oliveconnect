package tn.oliveconnect.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tn.oliveconnect.entity.Notification;
import tn.oliveconnect.security.UserPrincipal;
import tn.oliveconnect.service.notification.NotificationService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "Notifications", description = "Observer-based user notifications and failure replay")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    @Operation(summary = "List notifications for the authenticated user")
    public ResponseEntity<List<Notification>> listMine(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(notificationService.listForUser(principal.getId()));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public ResponseEntity<Notification> markRead(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        return ResponseEntity.ok(notificationService.markRead(id, principal.getId()));
    }

    @PostMapping("/replay")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','RESPONSABLE')")
    @Operation(summary = "Replay failed notifications (statutEnvoi=ECHEC)")
    public ResponseEntity<Map<String, Integer>> replayFailed() {
        int replayed = notificationService.replayFailed();
        return ResponseEntity.ok(Map.of("replayed", replayed));
    }
}
