package tn.oliveconnect.service.kpi;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import tn.oliveconnect.entity.Kpi;
import tn.oliveconnect.entity.enums.TypeKPI;
import tn.oliveconnect.repository.KpiRepository;

import java.nio.charset.StandardCharsets;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;

@Service
public class KpiService {

    private static final Logger log = LoggerFactory.getLogger(KpiService.class);

    private final List<CalculateurKpi> strategies;
    private final KpiRepository kpiRepo;
    private final MongoTemplate mongoTemplate;

    public KpiService(List<CalculateurKpi> strategies,
                      KpiRepository kpiRepo,
                      MongoTemplate mongoTemplate) {
        this.strategies = strategies;
        this.kpiRepo = kpiRepo;
        this.mongoTemplate = mongoTemplate;
    }

    @Scheduled(cron = "0 0 * * * *")
    public void scheduledBatch() {
        recompute(YearMonth.now().toString());
    }

    public Map<String, Object> recompute(String periode) {
        String targetPeriod = (periode == null || periode.isBlank()) ? YearMonth.now().toString() : periode.trim();
        long start = System.currentTimeMillis();
        int count = 0;
        for (CalculateurKpi strategy : strategies) {
            List<Kpi> computed = strategy.compute(targetPeriod);
            kpiRepo.saveAll(computed);
            count += computed.size();
        }
        long durationMs = System.currentTimeMillis() - start;
        log.info("KPI batch recomputed periode={} count={} durationMs={}", targetPeriod, count, durationMs);
        return Map.of("periode", targetPeriod, "count", count, "durationMs", durationMs);
    }

    /**
     * RG-07: Reads only from materialized `kpis` collection (never computed on the fly).
     */
    public List<Kpi> query(String periode, TypeKPI typeKPI, String zone) {
        Query q = new Query();
        if (periode != null && !periode.isBlank()) {
            q.addCriteria(Criteria.where("periode").is(periode.trim()));
        }
        if (typeKPI != null) {
            q.addCriteria(Criteria.where("typeKPI").is(typeKPI));
        }
        if (zone != null && !zone.isBlank()) {
            q.addCriteria(Criteria.where("zone").is(zone.trim()));
        }
        return mongoTemplate.find(q, Kpi.class);
    }

    public String exportCsv(String periode, TypeKPI typeKPI, String zone) {
        List<Kpi> list = query(periode, typeKPI, zone);
        StringBuilder sb = new StringBuilder("id,periode,typeKPI,vergerId,vergerNom,zone,valeur,unite\n");
        for (Kpi k : list) {
            sb.append(safe(k.getId())).append(',')
                    .append(safe(k.getPeriode())).append(',')
                    .append(k.getTypeKPI() != null ? k.getTypeKPI().name() : "").append(',')
                    .append(k.getVerger() != null ? safe(k.getVerger().getId()) : "").append(',')
                    .append(k.getVerger() != null ? safe(k.getVerger().getNom()) : "").append(',')
                    .append(safe(k.getZone())).append(',')
                    .append(k.getValeur() != null ? k.getValeur() : "").append(',')
                    .append(safe(k.getUnite())).append('\n');
        }
        return sb.toString();
    }

    public byte[] exportPdf(String periode, TypeKPI typeKPI, String zone) {
        List<Kpi> list = query(periode, typeKPI, zone);
        StringBuilder text = new StringBuilder("BT /F1 11 Tf 40 760 Td (OliveConnect KPI Report) Tj ");
        int y = 740;
        for (Kpi k : list) {
            if (y < 60) break;
            String line = String.format("%s | %s | %s | %.2f %s",
                    safe(k.getPeriode()),
                    k.getTypeKPI() != null ? k.getTypeKPI().name() : "",
                    k.getVerger() != null ? safe(k.getVerger().getNom()) : "",
                    k.getValeur() != null ? k.getValeur() : 0.0,
                    safe(k.getUnite()));
            String escaped = line.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)");
            text.append("0 -16 Td (").append(escaped).append(") Tj ");
            y -= 16;
        }
        text.append("ET");
        return buildMinimalPdf(text.toString());
    }

    private byte[] buildMinimalPdf(String contentStream) {
        byte[] streamBytes = contentStream.getBytes(StandardCharsets.US_ASCII);
        String obj1 = "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n";
        String obj2 = "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n";
        String obj3 = "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n";
        String obj4 = "4 0 obj << /Length " + streamBytes.length + " >> stream\n" + contentStream + "\nendstream endobj\n";
        String obj5 = "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n";

        String header = "%PDF-1.4\n";
        int off1 = header.length();
        int off2 = off1 + obj1.length();
        int off3 = off2 + obj2.length();
        int off4 = off3 + obj3.length();
        int off5 = off4 + obj4.length();
        int xrefPos = off5 + obj5.length();

        String xref = "xref\n0 6\n0000000000 65535 f \n"
                + String.format("%010d 00000 n \n", off1)
                + String.format("%010d 00000 n \n", off2)
                + String.format("%010d 00000 n \n", off3)
                + String.format("%010d 00000 n \n", off4)
                + String.format("%010d 00000 n \n", off5)
                + "trailer << /Size 6 /Root 1 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF";

        return (header + obj1 + obj2 + obj3 + obj4 + obj5 + xref).getBytes(StandardCharsets.US_ASCII);
    }

    private String safe(String s) {
        return s == null ? "" : s.replace(",", " ");
    }
}
