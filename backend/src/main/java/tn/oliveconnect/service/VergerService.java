package tn.oliveconnect.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.geo.Point;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import tn.oliveconnect.dto.orchard.CreateOrUpdateVergerRequest;
import tn.oliveconnect.dto.orchard.PublicVergerDto;
import tn.oliveconnect.dto.orchard.VergerDetailDto;
import tn.oliveconnect.entity.ProfilAgriculteur;
import tn.oliveconnect.entity.Verger;
import tn.oliveconnect.entity.enums.Role;
import tn.oliveconnect.entity.enums.StatutRecolte;
import tn.oliveconnect.exception.ApiException;
import tn.oliveconnect.repository.ProfilAgriculteurRepository;
import tn.oliveconnect.repository.VergerRepository;
import tn.oliveconnect.security.UserPrincipal;

import java.util.List;
import java.util.UUID;

@Service
public class VergerService {

    private static final Logger log = LoggerFactory.getLogger(VergerService.class);

    private final VergerRepository vergerRepo;
    private final ProfilAgriculteurRepository agriRepo;
    private final MongoTemplate mongoTemplate;

    public VergerService(VergerRepository vergerRepo,
                         ProfilAgriculteurRepository agriRepo,
                         MongoTemplate mongoTemplate) {
        this.vergerRepo = vergerRepo;
        this.agriRepo = agriRepo;
        this.mongoTemplate = mongoTemplate;
    }

    /**
     * RG-06: Public map projection excluding personal/farmer data (agriculteurId, historique).
     */
    public List<PublicVergerDto> getPublicMap(String zone, String variete, StatutRecolte statutRecolte,
                                              Double lat, Double lng, Double radiusKm) {
        Query query = new Query();
        query.fields().exclude("agriculteurId", "historique");

        if (zone != null && !zone.isBlank()) {
            query.addCriteria(Criteria.where("zone").is(zone.trim()));
        }
        if (variete != null && !variete.isBlank()) {
            query.addCriteria(Criteria.where("variete").is(variete.trim()));
        }
        if (statutRecolte != null) {
            query.addCriteria(Criteria.where("statutRecolte").is(statutRecolte));
        } else {
            query.addCriteria(Criteria.where("statutRecolte").ne(StatutRecolte.ARCHIVE));
        }
        if (lat != null && lng != null) {
            double maxMeters = (radiusKm != null && radiusKm > 0 ? radiusKm : 25.0) * 1000.0;
            query.addCriteria(Criteria.where("localisation").nearSphere(new Point(lng, lat)).maxDistance(maxMeters / 6378137.0));
        }

        return mongoTemplate.find(query, Verger.class).stream()
                .map(this::toPublicDto)
                .toList();
    }

    public List<VergerDetailDto> listForUser(UserPrincipal principal, String zone, StatutRecolte statut) {
        if (principal.getRole() == Role.AGRICULTEUR) {
            String farmerId = resolveFarmerProfileId(principal.getId());
            return vergerRepo.findByAgriculteurId(farmerId).stream()
                    .map(this::toDetailDto)
                    .toList();
        }
        Query query = new Query();
        if (zone != null && !zone.isBlank()) {
            query.addCriteria(Criteria.where("zone").is(zone.trim()));
        }
        if (statut != null) {
            query.addCriteria(Criteria.where("statutRecolte").is(statut));
        }
        return mongoTemplate.find(query, Verger.class).stream()
                .map(this::toDetailDto)
                .toList();
    }

    public List<VergerDetailDto> listMine(UserPrincipal principal) {
        String farmerId = resolveFarmerProfileId(principal.getId());
        return vergerRepo.findByAgriculteurId(farmerId).stream()
                .map(this::toDetailDto)
                .toList();
    }

    public VergerDetailDto getById(String id) {
        Verger v = vergerRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Orchard not found: " + id));
        return toDetailDto(v);
    }

    public VergerDetailDto create(UserPrincipal principal, CreateOrUpdateVergerRequest req) {
        String farmerId = resolveFarmerProfileId(principal.getId());
        Verger v = new Verger();
        v.setId("V_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        v.setNom(req.nom().trim());
        v.setZone(req.zone().trim());
        v.setVariete(req.variete().trim());
        v.setLocalisation(new GeoJsonPoint(req.longitude(), req.latitude()));
        v.setAgriculteurId(farmerId);
        v.setStatutRecolte(req.statutRecolte() != null ? req.statutRecolte() : StatutRecolte.EN_PRODUCTION);
        if (req.rendementKgHa() != null) {
            v.setRendementActuel(new Verger.Rendement(req.rendementKgHa(), req.qualite()));
        }
        vergerRepo.save(v);
        log.info("Verger {} created by farmer={}", v.getId(), farmerId);
        return toDetailDto(v);
    }

    public VergerDetailDto update(UserPrincipal principal, String id, CreateOrUpdateVergerRequest req) {
        String farmerId = resolveFarmerProfileId(principal.getId());
        Verger v = vergerRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Orchard not found: " + id));
        if (!farmerId.equals(v.getAgriculteurId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "RG-01",
                    "Farmer " + farmerId + " does not own orchard " + id);
        }
        v.setNom(req.nom().trim());
        v.setZone(req.zone().trim());
        v.setVariete(req.variete().trim());
        v.setLocalisation(new GeoJsonPoint(req.longitude(), req.latitude()));
        if (req.statutRecolte() != null) {
            v.setStatutRecolte(req.statutRecolte());
        }
        if (req.rendementKgHa() != null) {
            v.setRendementActuel(new Verger.Rendement(req.rendementKgHa(), req.qualite()));
        }
        vergerRepo.save(v);
        log.info("Verger {} updated by farmer={}", v.getId(), farmerId);
        return toDetailDto(v);
    }

    public VergerDetailDto archive(UserPrincipal principal, String id) {
        String farmerId = resolveFarmerProfileId(principal.getId());
        Verger v = vergerRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Orchard not found: " + id));
        if (!farmerId.equals(v.getAgriculteurId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "RG-01",
                    "Farmer " + farmerId + " does not own orchard " + id);
        }
        StatutRecolte prev = v.getStatutRecolte();
        v.setStatutRecolte(StatutRecolte.ARCHIVE);
        vergerRepo.save(v);
        log.info("Verger {} {} -> ARCHIVE by {}", v.getId(), prev, farmerId);
        return toDetailDto(v);
    }

    public String resolveFarmerProfileId(String utilisateurId) {
        return agriRepo.findByUtilisateurId(utilisateurId)
                .map(ProfilAgriculteur::getId)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Farmer profile not found for user"));
    }

    private PublicVergerDto toPublicDto(Verger v) {
        double lng = v.getLocalisation() != null ? v.getLocalisation().getX() : 0.0;
        double lat = v.getLocalisation() != null ? v.getLocalisation().getY() : 0.0;
        return new PublicVergerDto(
                v.getId(),
                v.getNom(),
                v.getZone(),
                v.getVariete(),
                v.getStatutRecolte(),
                lng,
                lat,
                v.getDerniereMaturite() != null ? v.getDerniereMaturite().getIndice() : null,
                v.getRendementActuel() != null ? v.getRendementActuel().getKgHa() : null
        );
    }

    private VergerDetailDto toDetailDto(Verger v) {
        double lng = v.getLocalisation() != null ? v.getLocalisation().getX() : 0.0;
        double lat = v.getLocalisation() != null ? v.getLocalisation().getY() : 0.0;
        return new VergerDetailDto(
                v.getId(),
                v.getNom(),
                v.getZone(),
                v.getVariete(),
                lng,
                lat,
                v.getAgriculteurId(),
                v.getStatutRecolte(),
                v.getDerniereMaturite(),
                v.getRendementActuel(),
                v.getHistorique()
        );
    }
}
