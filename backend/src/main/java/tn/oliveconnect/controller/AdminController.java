package tn.oliveconnect.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tn.oliveconnect.dto.admin.UpdateAccountStatusRequest;
import tn.oliveconnect.dto.auth.UserSummaryResponse;
import tn.oliveconnect.security.UserPrincipal;
import tn.oliveconnect.service.AdminService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMINISTRATEUR')")
@Tag(name = "Admin Users", description = "Account management (ADMINISTRATEUR only)")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping
    @Operation(summary = "List all user accounts and profiles")
    public ResponseEntity<List<UserSummaryResponse>> listUsers() {
        return ResponseEntity.ok(adminService.listUsers());
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Activate, suspend, or set pending status on a user account")
    public ResponseEntity<UserSummaryResponse> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody UpdateAccountStatusRequest req,
            @AuthenticationPrincipal UserPrincipal admin) {
        return ResponseEntity.ok(adminService.updateStatus(id, req.statutCompte(), admin.getId()));
    }
}
