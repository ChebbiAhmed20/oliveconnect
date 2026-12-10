package tn.oliveconnect.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.oliveconnect.dto.tour.PlanTourRequest;
import tn.oliveconnect.entity.*;
import tn.oliveconnect.entity.enums.*;
import tn.oliveconnect.exception.ApiException;
import tn.oliveconnect.repository.*;
import tn.oliveconnect.service.notification.DomainNotificationEvent;
import tn.oliveconnect.service.state.DeclarationStateMachine;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class TourService {

    private static final Logger log = LoggerFactory.getLogger(TourService.class);

    private final TourneeRepository tourneeRepo;
    private final DeclarationCollecteRepository declRepo;
    private final RessourceRepository ressourceRepo;
    private final UtilisateurRepository utilisateurRepo;
    private final VergerRepository vergerRepo;
    private final ProfilAgriculteurRepository agriRepo;
    private final ApplicationEventPublisher eventPublisher;

    public TourService(TourneeRepository tourneeRepo,
                       DeclarationCollecteRepository declRepo,
                       RessourceRepository ressourceRepo,
                       UtilisateurRepository utilisateurRepo,
                       VergerRepository vergerRepo,
                       ProfilAgriculteurRepository agriRepo,
                       ApplicationEventPublisher eventPublisher) {
        this.tourneeRepo = tourneeRepo;
        this.declRepo = declRepo;
        this.ressourceRepo = ressourceRepo;
        this.utilisateurRepo = utilisateurRepo;
        this.vergerRepo = vergerRepo;
        this.agriRepo = agriRepo;
        this.eventPublisher = eventPublisher;
    }

    public List<Tournee> list(StatutTournee statut) {
        if (statut != null) {
            return tourneeRepo.findByStatutIn(List.of(statut));
        }
        return tourneeRepo.findAll();
    }

    public Tournee getById(String id) {
        return tourneeRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Tour not found: " + id));
    }

    /**
     * Plan a tour in ONE MongoDB multi-document transaction:
     * RG-04 (resource availability + @Version) + RG-05 (benne capacity >= estimated quantity)
     * + mark resources INDISPONIBLE + declaration VALIDEE -> PLANIFIEE (RG-03) + create Tournee.
     */
    @Transactional
    public Tournee planTour(PlanTourRequest req, String managerId) {
        DeclarationCollecte decl = declRepo.findById(req.declarationId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Declaration not found: " + req.declarationId()));

        if (decl.getStatutActuel() != StatutDeclaration.VALIDEE) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Declaration " + decl.getId() + " must be VALIDEE to plan a tour (current=" + decl.getStatutActuel() + ")");
        }

        Instant dateDebut = req.dateDebut();
        Instant dateFin = req.dateFin() != null ? req.dateFin() : dateDebut.plusSeconds(8 * 3600);
        if (!dateFin.isAfter(dateDebut)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "dateFin must be after dateDebut");
        }

        List<Ressource> resources = new ArrayList<>();
        for (String rId : req.ressourceIds()) {
            Ressource r = ressourceRepo.findById(rId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Resource not found: " + rId));
            resources.add(r);
        }

        List<Tournee> activeTours = tourneeRepo.findByStatutIn(List.of(StatutTournee.PLANIFIEE, StatutTournee.EN_COURS));

        // RG-04: availability & overlap check
        for (Ressource r : resources) {
            if (!r.estDisponible()) {
                throw new ApiException(HttpStatus.CONFLICT, "RG-04",
                        "resource=" + r.getId() + " is not DISPONIBLE (status=" + r.getStatut() + ")");
            }
            for (Tournee existing : activeTours) {
                boolean assigned = existing.getRessources().stream()
                        .anyMatch(ra -> r.getId().equals(ra.getRessourceId()));
                if (assigned && ResourceService.overlaps(existing, dateDebut, dateFin)) {
                    throw new ApiException(HttpStatus.CONFLICT, "RG-04",
                            "resource=" + r.getId() + " overlaps tour=" + existing.getId());
                }
            }
        }

        // RG-05: total benne capacity >= estimated quantity
        double totalBenneCapacity = resources.stream()
                .filter(r -> r.getType() == TypeRessource.BENNE)
                .mapToDouble(Ressource::getCapaciteTotale)
                .sum();
        if (totalBenneCapacity < decl.getQuantiteEstimee()) {
            throw new ApiException(HttpStatus.CONFLICT, "RG-05",
                    "Total benne capacity (" + totalBenneCapacity + " kg) < estimated quantity ("
                            + decl.getQuantiteEstimee() + " kg)");
        }

        // Mark resources unavailable (optimistic locking via @Version)
        List<Tournee.RessourceAffectee> assignedList = new ArrayList<>();
        for (Ressource r : resources) {
            r.setStatut(StatutRessource.INDISPONIBLE);
            ressourceRepo.save(r);
            assignedList.add(new Tournee.RessourceAffectee(r.getId(), r.getType(), r.getNom(), r.getCapacite()));
        }

        // Transition declaration VALIDEE -> PLANIFIEE (RG-03)
        DeclarationStateMachine.transition(decl, StatutDeclaration.PLANIFIEE);
        declRepo.save(decl);

        Tournee tour = new Tournee();
        tour.setId("T_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        tour.setDeclarationId(decl.getId());
        tour.setDateDebut(dateDebut);
        tour.setDateFin(dateFin);
        tour.setStatut(StatutTournee.PLANIFIEE);
        tour.setVergerConcerne(new Tournee.VergerRef(decl.getVerger().getId(), decl.getVerger().getNom()));
        tour.setRessources(assignedList);
        tour.setResponsableCollecteId(managerId);

        if (req.chefEquipeId() != null && !req.chefEquipeId().isBlank()) {
            Utilisateur chef = utilisateurRepo.findById(req.chefEquipeId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Chef equipe not found: " + req.chefEquipeId()));
            tour.setChefEquipeId(chef.getId());
            tour.setChefEquipe(new Tournee.ChefEquipeRef(chef.getId(), chef.getNomComplet()));
        }

        tourneeRepo.save(tour);
        log.info("Tour {} planned for declaration={} verger={} resources={} by {}",
                tour.getId(), decl.getId(), decl.getVerger().getId(), req.ressourceIds(), managerId);
        String farmerUserId = agriRepo.findById(decl.getAgriculteur().getId())
                .map(ProfilAgriculteur::getUtilisateurId)
                .orElse(decl.getAgriculteur().getId());
        eventPublisher.publishEvent(new DomainNotificationEvent(
                farmerUserId,
                "TOURNEE_PLANIFIEE",
                "Une tournée (" + tour.getId() + ") est planifiée pour " + decl.getVerger().getNom() + ".",
                "TOURNEE",
                tour.getId()
        ));
        return tour;
    }

    @Transactional
    public Tournee cancelTour(String tourId, String actorId) {
        Tournee tour = getById(tourId);
        if (tour.getStatut() == StatutTournee.EN_COURS) {
            throw new ApiException(HttpStatus.CONFLICT, "RG-02",
                    "Cannot cancel tour " + tourId + " while EN_COURS");
        }
        if (tour.getStatut() == StatutTournee.TERMINEE || tour.getStatut() == StatutTournee.ANNULEE) {
            throw new ApiException(HttpStatus.CONFLICT, "Tour " + tourId + " is already " + tour.getStatut());
        }
        StatutTournee prev = tour.getStatut();
        tour.setStatut(StatutTournee.ANNULEE);
        tourneeRepo.save(tour);
        releaseResources(tour);
        log.info("Tour {} {} -> ANNULEE by {} (resources released)", tourId, prev, actorId);
        return tour;
    }

    @Transactional
    public Tournee startTour(String tourId, String chefId) {
        Tournee tour = getById(tourId);
        if (tour.getStatut() != StatutTournee.PLANIFIEE) {
            throw new ApiException(HttpStatus.CONFLICT, "Tour " + tourId + " must be PLANIFIEE to start");
        }
        tour.setStatut(StatutTournee.EN_COURS);
        tourneeRepo.save(tour);

        if (tour.getDeclarationId() != null) {
            declRepo.findById(tour.getDeclarationId()).ifPresent(decl -> {
                DeclarationStateMachine.transition(decl, StatutDeclaration.EN_COURS);
                declRepo.save(decl);
            });
        }
        if (tour.getVergerConcerne() != null) {
            vergerRepo.findById(tour.getVergerConcerne().getId()).ifPresent(v -> {
                v.setStatutRecolte(StatutRecolte.RECOLTE_EN_COURS);
                vergerRepo.save(v);
            });
        }
        log.info("Tour {} PLANIFIEE -> EN_COURS by {}", tourId, chefId);
        return tour;
    }

    @Transactional
    public Tournee completeTour(String tourId, String chefId) {
        Tournee tour = getById(tourId);
        if (tour.getStatut() != StatutTournee.EN_COURS) {
            throw new ApiException(HttpStatus.CONFLICT, "Tour " + tourId + " must be EN_COURS to complete");
        }
        tour.setStatut(StatutTournee.TERMINEE);
        tour.setDateFin(Instant.now());
        tourneeRepo.save(tour);
        releaseResources(tour);

        if (tour.getDeclarationId() != null) {
            declRepo.findById(tour.getDeclarationId()).ifPresent(decl -> {
                DeclarationStateMachine.transition(decl, StatutDeclaration.TERMINEE);
                declRepo.save(decl);
            });
        }
        if (tour.getVergerConcerne() != null) {
            vergerRepo.findById(tour.getVergerConcerne().getId()).ifPresent(v -> {
                v.setStatutRecolte(StatutRecolte.RECOLTE_TERMINEE);
                vergerRepo.save(v);
            });
        }
        log.info("Tour {} EN_COURS -> TERMINEE by {}", tourId, chefId);
        return tour;
    }

    private void releaseResources(Tournee tour) {
        for (Tournee.RessourceAffectee ra : tour.getRessources()) {
            ressourceRepo.findById(ra.getRessourceId()).ifPresent(r -> {
                if (r.getStatut() == StatutRessource.INDISPONIBLE) {
                    r.setStatut(StatutRessource.DISPONIBLE);
                    ressourceRepo.save(r);
                }
            });
        }
    }
}
