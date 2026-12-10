package tn.oliveconnect.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tn.oliveconnect.dto.tour.PlanTourRequest;
import tn.oliveconnect.entity.Tournee;
import tn.oliveconnect.entity.enums.StatutTournee;
import tn.oliveconnect.security.UserPrincipal;
import tn.oliveconnect.service.TourService;

import java.util.List;

@RestController
@RequestMapping("/api/tours")
@Tag(name = "Tours", description = "Collection tour planning and field progress (F3, RG-04, RG-05)")
public class TourController {

    private final TourService tourService;

    public TourController(TourService tourService) {
        this.tourService = tourService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMINISTRATEUR')")
    @Operation(summary = "List collection tours")
    public ResponseEntity<List<Tournee>> list(@RequestParam(required = false) StatutTournee statut) {
        return ResponseEntity.ok(tourService.list(statut));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMINISTRATEUR')")
    @Operation(summary = "Get tour details")
    public ResponseEntity<Tournee> getById(@PathVariable String id) {
        return ResponseEntity.ok(tourService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('RESPONSABLE_COLLECTE')")
    @Operation(summary = "Plan a tour in one transaction (RG-04 + RG-05)")
    public ResponseEntity<Tournee> plan(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PlanTourRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tourService.planTour(req, principal.getId()));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('RESPONSABLE_COLLECTE')")
    @Operation(summary = "Cancel a planned tour and release resources (RG-02)")
    public ResponseEntity<Tournee> cancel(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        return ResponseEntity.ok(tourService.cancelTour(id, principal.getId()));
    }

    @PatchMapping("/{id}/start")
    @PreAuthorize("hasRole('CHEF_EQUIPE')")
    @Operation(summary = "Start tour execution (PLANIFIEE -> EN_COURS)")
    public ResponseEntity<Tournee> start(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        return ResponseEntity.ok(tourService.startTour(id, principal.getId()));
    }

    @PatchMapping("/{id}/complete")
    @PreAuthorize("hasRole('CHEF_EQUIPE')")
    @Operation(summary = "Complete tour execution and release resources (EN_COURS -> TERMINEE)")
    public ResponseEntity<Tournee> complete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        return ResponseEntity.ok(tourService.completeTour(id, principal.getId()));
    }
}
