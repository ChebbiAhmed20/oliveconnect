package tn.oliveconnect.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import tn.oliveconnect.dto.press.CreatePressReceptionRequest;
import tn.oliveconnect.entity.ReceptionPressoir;
import tn.oliveconnect.entity.Tournee;
import tn.oliveconnect.entity.Verger;
import tn.oliveconnect.exception.ApiException;
import tn.oliveconnect.repository.ReceptionPressoirRepository;
import tn.oliveconnect.repository.TourneeRepository;
import tn.oliveconnect.repository.VergerRepository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class PressService {

    private static final Logger log = LoggerFactory.getLogger(PressService.class);

    private final ReceptionPressoirRepository receptionRepo;
    private final TourneeRepository tourneeRepo;
    private final VergerRepository vergerRepo;

    public PressService(ReceptionPressoirRepository receptionRepo,
                        TourneeRepository tourneeRepo,
                        VergerRepository vergerRepo) {
        this.receptionRepo = receptionRepo;
        this.tourneeRepo = tourneeRepo;
        this.vergerRepo = vergerRepo;
    }

    public List<ReceptionPressoir> list() {
        return receptionRepo.findAll();
    }

    public ReceptionPressoir recordReception(CreatePressReceptionRequest req, String pressManagerId) {
        Tournee tour = tourneeRepo.findById(req.tourneeId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Tour not found: " + req.tourneeId()));

        String vergerNom = tour.getVergerConcerne() != null ? tour.getVergerConcerne().getNom() : "Unknown";
        Instant now = Instant.now();

        ReceptionPressoir rec = new ReceptionPressoir();
        rec.setId("REC_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        rec.setTourneeId(tour.getId());
        rec.setVergerNom(vergerNom);
        rec.setPoidsTotalKg(req.poidsTotalKg());
        rec.setQualite(req.qualite().trim());
        rec.setDateReception(now);
        receptionRepo.save(rec);

        if (tour.getVergerConcerne() != null) {
            vergerRepo.findById(tour.getVergerConcerne().getId()).ifPresent(v -> {
                v.getHistorique().add(new Verger.HistoriqueCollecte(now, req.poidsTotalKg(), req.qualite().trim()));
                vergerRepo.save(v);
            });
        }

        log.info("ReceptionPressoir {} recorded tour={} weight={}kg qualite={} by {}",
                rec.getId(), tour.getId(), req.poidsTotalKg(), rec.getQualite(), pressManagerId);
        return rec;
    }
}
