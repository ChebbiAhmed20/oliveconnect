package tn.oliveconnect.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import tn.oliveconnect.dto.orchard.PublicVergerDto;
import tn.oliveconnect.entity.enums.StatutRecolte;
import tn.oliveconnect.service.VergerService;

import java.util.List;

@RestController
@RequestMapping("/api/map/public")
@Tag(name = "Public Map", description = "Public orchard map without personal data (RG-06)")
public class PublicMapController {

    private final VergerService vergerService;

    public PublicMapController(VergerService vergerService) {
        this.vergerService = vergerService;
    }

    @GetMapping("/vergers")
    @Operation(summary = "List orchards for the public map (excludes personal data per RG-06)")
    public ResponseEntity<List<PublicVergerDto>> getPublicOrchards(
            @RequestParam(required = false) String zone,
            @RequestParam(required = false) String variete,
            @RequestParam(required = false) StatutRecolte statutRecolte,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false) Double radiusKm) {
        return ResponseEntity.ok(vergerService.getPublicMap(zone, variete, statutRecolte, lat, lng, radiusKm));
    }
}
