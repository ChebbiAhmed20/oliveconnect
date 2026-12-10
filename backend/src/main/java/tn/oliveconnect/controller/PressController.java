package tn.oliveconnect.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tn.oliveconnect.dto.press.CreatePressReceptionRequest;
import tn.oliveconnect.entity.ReceptionPressoir;
import tn.oliveconnect.security.UserPrincipal;
import tn.oliveconnect.service.PressService;

import java.util.List;

@RestController
@RequestMapping("/api/press/receptions")
@Tag(name = "Press Receptions", description = "Press weighing and quality reception (F1/F3)")
public class PressController {

    private final PressService pressService;

    public PressController(PressService pressService) {
        this.pressService = pressService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('RESPONSABLE_PRESSOIR','RESPONSABLE_COLLECTE','ADMINISTRATEUR')")
    @Operation(summary = "List press receptions")
    public ResponseEntity<List<ReceptionPressoir>> list() {
        return ResponseEntity.ok(pressService.list());
    }

    @PostMapping
    @PreAuthorize("hasRole('RESPONSABLE_PRESSOIR')")
    @Operation(summary = "Record press weighing and oil quality for a tour")
    public ResponseEntity<ReceptionPressoir> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreatePressReceptionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pressService.recordReception(req, principal.getId()));
    }
}
