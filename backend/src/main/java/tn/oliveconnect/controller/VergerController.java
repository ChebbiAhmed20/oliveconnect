package tn.oliveconnect.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tn.oliveconnect.dto.orchard.CreateOrUpdateVergerRequest;
import tn.oliveconnect.dto.orchard.VergerDetailDto;
import tn.oliveconnect.entity.enums.StatutRecolte;
import tn.oliveconnect.security.UserPrincipal;
import tn.oliveconnect.service.VergerService;

import java.util.List;

@RestController
@RequestMapping("/api/vergers")
@Tag(name = "Orchards", description = "Orchard sheets and farmer orchard management (RG-01)")
public class VergerController {

    private final VergerService vergerService;

    public VergerController(VergerService vergerService) {
        this.vergerService = vergerService;
    }

    @GetMapping
    @Operation(summary = "List orchards (farmers see only their own per RG-01; managers see all)")
    public ResponseEntity<List<VergerDetailDto>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String zone,
            @RequestParam(required = false) StatutRecolte statutRecolte) {
        return ResponseEntity.ok(vergerService.listForUser(principal, zone, statutRecolte));
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('AGRICULTEUR')")
    @Operation(summary = "List the authenticated farmer's own orchards (RG-01)")
    public ResponseEntity<List<VergerDetailDto>> listMine(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(vergerService.listMine(principal));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get full orchard sheet including yield and harvest history")
    public ResponseEntity<VergerDetailDto> getById(@PathVariable String id) {
        return ResponseEntity.ok(vergerService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('AGRICULTEUR')")
    @Operation(summary = "Create a new orchard owned by the authenticated farmer")
    public ResponseEntity<VergerDetailDto> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateOrUpdateVergerRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(vergerService.create(principal, req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('AGRICULTEUR')")
    @Operation(summary = "Update an orchard owned by the authenticated farmer (RG-01)")
    public ResponseEntity<VergerDetailDto> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody CreateOrUpdateVergerRequest req) {
        return ResponseEntity.ok(vergerService.update(principal, id, req));
    }

    @PatchMapping("/{id}/archive")
    @PreAuthorize("hasRole('AGRICULTEUR')")
    @Operation(summary = "Archive an orchard owned by the authenticated farmer (RG-01)")
    public ResponseEntity<VergerDetailDto> archive(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        return ResponseEntity.ok(vergerService.archive(principal, id));
    }
}
