package tn.oliveconnect.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tn.oliveconnect.dto.resource.CreateResourceRequest;
import tn.oliveconnect.entity.Ressource;
import tn.oliveconnect.entity.enums.StatutRessource;
import tn.oliveconnect.entity.enums.TypeRessource;
import tn.oliveconnect.security.UserPrincipal;
import tn.oliveconnect.service.ResourceService;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resources")
@Tag(name = "Resources", description = "Logistics resources and availability calendar (F3, RG-04)")
public class ResourceController {

    private final ResourceService resourceService;

    public ResourceController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMINISTRATEUR')")
    @Operation(summary = "List resources filtered by type and/or status")
    public ResponseEntity<List<Ressource>> list(
            @RequestParam(required = false) TypeRessource type,
            @RequestParam(required = false) StatutRessource statut) {
        return ResponseEntity.ok(resourceService.list(type, statut));
    }

    @GetMapping("/availability")
    @PreAuthorize("hasAnyRole('RESPONSABLE_COLLECTE','RESPONSABLE_LOGISTIQUE','ADMINISTRATEUR')")
    @Operation(summary = "Check available resources for a time slot")
    public ResponseEntity<List<Ressource>> availability(
            @RequestParam(required = false) TypeRessource type,
            @RequestParam(required = false) Instant dateDebut,
            @RequestParam(required = false) Instant dateFin) {
        return ResponseEntity.ok(resourceService.checkAvailability(type, dateDebut, dateFin));
    }

    @PostMapping
    @PreAuthorize("hasRole('RESPONSABLE_LOGISTIQUE')")
    @Operation(summary = "Create a new logistics resource")
    public ResponseEntity<Ressource> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateResourceRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(resourceService.create(req, principal.getId()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('RESPONSABLE_LOGISTIQUE')")
    @Operation(summary = "Update resource status (DISPONIBLE, INDISPONIBLE, HORS_SERVICE)")
    public ResponseEntity<Ressource> updateStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestBody Map<String, StatutRessource> body) {
        return ResponseEntity.ok(resourceService.updateStatus(id, body.get("statut"), principal.getId()));
    }
}
