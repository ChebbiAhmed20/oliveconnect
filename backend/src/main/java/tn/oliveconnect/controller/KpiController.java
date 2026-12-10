package tn.oliveconnect.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tn.oliveconnect.entity.Kpi;
import tn.oliveconnect.entity.enums.TypeKPI;
import tn.oliveconnect.service.kpi.KpiService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/kpis")
@Tag(name = "Dashboard KPIs", description = "Materialized KPI queries, batch recompute, and CSV/PDF export (F5, RG-07)")
public class KpiController {

    private final KpiService kpiService;

    public KpiController(KpiService kpiService) {
        this.kpiService = kpiService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','RESPONSABLE_COLLECTE','RESPONSABLE_PRESSOIR')")
    @Operation(summary = "Read materialized KPIs from `kpis` collection (RG-07)")
    public ResponseEntity<List<Kpi>> list(
            @RequestParam(required = false) String periode,
            @RequestParam(required = false) TypeKPI typeKPI,
            @RequestParam(required = false) String zone) {
        return ResponseEntity.ok(kpiService.query(periode, typeKPI, zone));
    }

    @PostMapping("/recompute")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    @Operation(summary = "Run KPI Strategy batch aggregation and store into `kpis` (RG-07)")
    public ResponseEntity<Map<String, Object>> recompute(@RequestParam(required = false) String periode) {
        return ResponseEntity.ok(kpiService.recompute(periode));
    }

    @GetMapping(value = "/export/csv", produces = "text/csv")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','RESPONSABLE_COLLECTE','RESPONSABLE_PRESSOIR')")
    @Operation(summary = "Export KPIs as CSV")
    public ResponseEntity<String> exportCsv(
            @RequestParam(required = false) String periode,
            @RequestParam(required = false) TypeKPI typeKPI,
            @RequestParam(required = false) String zone) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=kpis.csv")
                .body(kpiService.exportCsv(periode, typeKPI, zone));
    }

    @GetMapping(value = "/export/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR','RESPONSABLE_COLLECTE','RESPONSABLE_PRESSOIR')")
    @Operation(summary = "Export KPIs as PDF")
    public ResponseEntity<byte[]> exportPdf(
            @RequestParam(required = false) String periode,
            @RequestParam(required = false) TypeKPI typeKPI,
            @RequestParam(required = false) String zone) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=kpis.pdf")
                .body(kpiService.exportPdf(periode, typeKPI, zone));
    }
}
