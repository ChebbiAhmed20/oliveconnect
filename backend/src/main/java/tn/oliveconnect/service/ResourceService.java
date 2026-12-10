package tn.oliveconnect.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import tn.oliveconnect.dto.resource.CreateResourceRequest;
import tn.oliveconnect.entity.Ressource;
import tn.oliveconnect.entity.Tournee;
import tn.oliveconnect.entity.enums.StatutRessource;
import tn.oliveconnect.entity.enums.StatutTournee;
import tn.oliveconnect.entity.enums.TypeRessource;
import tn.oliveconnect.exception.ApiException;
import tn.oliveconnect.repository.RessourceRepository;
import tn.oliveconnect.repository.TourneeRepository;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ResourceService {

    private static final Logger log = LoggerFactory.getLogger(ResourceService.class);

    private final RessourceRepository ressourceRepo;
    private final TourneeRepository tourneeRepo;

    public ResourceService(RessourceRepository ressourceRepo, TourneeRepository tourneeRepo) {
        this.ressourceRepo = ressourceRepo;
        this.tourneeRepo = tourneeRepo;
    }

    public List<Ressource> list(TypeRessource type, StatutRessource statut) {
        if (type != null && statut != null) {
            return ressourceRepo.findByTypeAndStatut(type, statut);
        }
        if (statut != null) {
            return ressourceRepo.findByStatut(statut);
        }
        if (type != null) {
            return ressourceRepo.findAll().stream().filter(r -> r.getType() == type).toList();
        }
        return ressourceRepo.findAll();
    }

    public List<Ressource> checkAvailability(TypeRessource type, Instant dateDebut, Instant dateFin) {
        List<Ressource> candidates = (type != null)
                ? ressourceRepo.findByTypeAndStatut(type, StatutRessource.DISPONIBLE)
                : ressourceRepo.findByStatut(StatutRessource.DISPONIBLE);

        if (dateDebut == null || dateFin == null) {
            return candidates;
        }

        List<Tournee> activeTours = tourneeRepo.findByStatutIn(List.of(StatutTournee.PLANIFIEE, StatutTournee.EN_COURS));
        Set<String> busyIds = activeTours.stream()
                .filter(t -> overlaps(t, dateDebut, dateFin))
                .flatMap(t -> t.getRessources().stream().map(Tournee.RessourceAffectee::getRessourceId))
                .collect(Collectors.toSet());

        return candidates.stream()
                .filter(r -> !busyIds.contains(r.getId()))
                .toList();
    }

    public Ressource create(CreateResourceRequest req, String managerId) {
        Ressource r = new Ressource();
        r.setId(req.type().name() + "_" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        r.setType(req.type());
        r.setNom(req.nom().trim());
        r.setCapacite(req.capacite());
        r.setStatut(req.statut() != null ? req.statut() : StatutRessource.DISPONIBLE);
        r.setGestionnaireId(managerId);
        r.setNomEntrepot(req.nomEntrepot());
        ressourceRepo.save(r);
        log.info("Ressource {} created type={} by {}", r.getId(), r.getType(), managerId);
        return r;
    }

    public Ressource updateStatus(String id, StatutRessource newStatus, String managerId) {
        Ressource r = ressourceRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Resource not found: " + id));
        StatutRessource prev = r.getStatut();
        r.setStatut(newStatus);
        ressourceRepo.save(r);
        log.info("Ressource {} {} -> {} by {}", id, prev, newStatus, managerId);
        return r;
    }

    public static boolean overlaps(Tournee t, Instant start, Instant end) {
        Instant tStart = t.getDateDebut();
        Instant tEnd = t.getDateFin() != null ? t.getDateFin() : tStart.plusSeconds(8 * 3600);
        return tStart.isBefore(end) && start.isBefore(tEnd);
    }
}
