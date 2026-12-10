package tn.oliveconnect.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tn.oliveconnect.dto.declaration.CreateDeclarationRequest;
import tn.oliveconnect.dto.declaration.DeclarationResponse;
import tn.oliveconnect.dto.declaration.UpdateDeclarationRequest;
import tn.oliveconnect.entity.enums.StatutDeclaration;
import tn.oliveconnect.security.UserPrincipal;
import tn.oliveconnect.service.DeclarationService;

import java.util.List;

@RestController
@RequestMapping("/api/declarations")
@Tag(name = "Declarations", description = "Harvest declarations and maturity reporting (F1, RG-01..03)")
public class DeclarationController {

    private final DeclarationService declarationService;

    public DeclarationController(DeclarationService declarationService) {
        this.declarationService = declarationService;
    }

    @GetMapping
    @Operation(summary = "List declarations (farmers see only their own per RG-01; managers see all)")
    public ResponseEntity<List<DeclarationResponse>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) StatutDeclaration statut) {
        return ResponseEntity.ok(declarationService.listForUser(principal, statut));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get declaration by id (RG-01 for farmers)")
    public ResponseEntity<DeclarationResponse> getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        return ResponseEntity.ok(declarationService.getById(principal, id));
    }

    @PostMapping
    @PreAuthorize("hasRole('AGRICULTEUR')")
    @Operation(summary = "Submit a harvest declaration (maturity OPTIMALE/DEPASSEE auto-sets URGENTE)")
    public ResponseEntity<DeclarationResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateDeclarationRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(declarationService.create(principal, req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('AGRICULTEUR')")
    @Operation(summary = "Modify a declaration (RG-01, RG-02)")
    public ResponseEntity<DeclarationResponse> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody UpdateDeclarationRequest req) {
        return ResponseEntity.ok(declarationService.update(principal, id, req));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('AGRICULTEUR')")
    @Operation(summary = "Cancel a declaration (RG-01, RG-02, RG-03)")
    public ResponseEntity<DeclarationResponse> cancel(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        return ResponseEntity.ok(declarationService.cancel(principal, id));
    }

    @PatchMapping("/{id}/validate")
    @PreAuthorize("hasRole('RESPONSABLE_COLLECTE')")
    @Operation(summary = "Validate a submitted declaration (SOUMISE -> VALIDEE, RG-03)")
    public ResponseEntity<DeclarationResponse> validate(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        return ResponseEntity.ok(declarationService.validate(principal, id));
    }

    @PatchMapping("/{id}/refuse")
    @PreAuthorize("hasRole('RESPONSABLE_COLLECTE')")
    @Operation(summary = "Refuse a submitted declaration (SOUMISE -> REFUSEE, RG-03)")
    public ResponseEntity<DeclarationResponse> refuse(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        return ResponseEntity.ok(declarationService.refuse(principal, id));
    }
}
