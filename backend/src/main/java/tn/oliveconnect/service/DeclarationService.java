package tn.oliveconnect.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import tn.oliveconnect.service.notification.DomainNotificationEvent;
import tn.oliveconnect.dto.declaration.CreateDeclarationRequest;
import tn.oliveconnect.dto.declaration.DeclarationResponse;
import tn.oliveconnect.dto.declaration.UpdateDeclarationRequest;
import tn.oliveconnect.entity.DeclarationCollecte;
import tn.oliveconnect.entity.ProfilAgriculteur;
import tn.oliveconnect.entity.Verger;
import tn.oliveconnect.entity.enums.IndiceMaturite;
import tn.oliveconnect.entity.enums.Role;
import tn.oliveconnect.entity.enums.StatutDeclaration;
import tn.oliveconnect.entity.enums.StatutRecolte;
import tn.oliveconnect.entity.enums.TypeDeclaration;
import tn.oliveconnect.exception.ApiException;
import tn.oliveconnect.repository.DeclarationCollecteRepository;
import tn.oliveconnect.repository.ProfilAgriculteurRepository;
import tn.oliveconnect.repository.VergerRepository;
import tn.oliveconnect.security.UserPrincipal;
import tn.oliveconnect.service.state.DeclarationStateMachine;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class DeclarationService {

    private static final Logger log = LoggerFactory.getLogger(DeclarationService.class);

    private final DeclarationCollecteRepository declarationRepo;
    private final VergerRepository vergerRepo;
    private final ProfilAgriculteurRepository agriRepo;
    private final ApplicationEventPublisher eventPublisher;

    public DeclarationService(DeclarationCollecteRepository declarationRepo,
                              VergerRepository vergerRepo,
                              ProfilAgriculteurRepository agriRepo,
                              ApplicationEventPublisher eventPublisher) {
        this.declarationRepo = declarationRepo;
        this.vergerRepo = vergerRepo;
        this.agriRepo = agriRepo;
        this.eventPublisher = eventPublisher;
    }

    public List<DeclarationResponse> listForUser(UserPrincipal principal, StatutDeclaration statut) {
        if (principal.getRole() == Role.AGRICULTEUR) {
            ProfilAgriculteur farmer = resolveFarmer(principal.getId());
            return declarationRepo.findByAgriculteurId(farmer.getId()).stream()
                    .filter(d -> statut == null || d.getStatutActuel() == statut)
                    .map(DeclarationResponse::from)
                    .toList();
        }
        List<DeclarationCollecte> list = (statut != null)
                ? declarationRepo.findByStatutActuel(statut)
                : declarationRepo.findAll();
        return list.stream().map(DeclarationResponse::from).toList();
    }

    public DeclarationResponse getById(UserPrincipal principal, String id) {
        DeclarationCollecte decl = findOrThrow(id);
        if (principal.getRole() == Role.AGRICULTEUR) {
            ProfilAgriculteur farmer = resolveFarmer(principal.getId());
            if (!farmer.getId().equals(decl.getAgriculteur().getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "RG-01",
                        "Farmer " + farmer.getId() + " does not own declaration " + id);
            }
        }
        return DeclarationResponse.from(decl);
    }

    public DeclarationResponse create(UserPrincipal principal, CreateDeclarationRequest req) {
        ProfilAgriculteur farmer = resolveFarmer(principal.getId());
        Verger verger = vergerRepo.findById(req.vergerId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Orchard not found: " + req.vergerId()));

        if (!farmer.getId().equals(verger.getAgriculteurId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "RG-01",
                    "Farmer " + farmer.getId() + " cannot declare on unowned orchard " + verger.getId());
        }
        if (verger.getStatutRecolte() == StatutRecolte.ARCHIVE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Orchard " + verger.getId() + " is archived");
        }

        TypeDeclaration resolvedType = req.type() != null ? req.type() : TypeDeclaration.PLANIFIEE;
        if (req.signalementMaturite() != null) {
            verger.setDerniereMaturite(new Verger.Maturite(req.signalementMaturite(), Instant.now()));
            if (req.signalementMaturite() == IndiceMaturite.OPTIMALE
                    || req.signalementMaturite() == IndiceMaturite.DEPASSEE) {
                resolvedType = TypeDeclaration.URGENTE;
                verger.setStatutRecolte(StatutRecolte.PRET_A_RECOLTER);
            }
            vergerRepo.save(verger);
        }

        DeclarationCollecte decl = new DeclarationCollecte();
        decl.setId("D_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        decl.setVerger(new DeclarationCollecte.VergerRef(verger.getId(), verger.getNom(), verger.getZone()));
        decl.setAgriculteur(new DeclarationCollecte.AgriculteurRef(farmer.getId(), farmer.getNumeroAdherent()));
        decl.setType(resolvedType);
        decl.setQuantiteEstimee(req.quantiteEstimee());
        decl.setDateSouhaitee(req.dateSouhaitee());
        decl.setStatutActuel(StatutDeclaration.SOUMISE);
        decl.getHistoriqueStatuts().add(new DeclarationCollecte.StatutHistorique(StatutDeclaration.SOUMISE, Instant.now()));

        declarationRepo.save(decl);
        log.info("Declaration {} created type={} verger={} by farmer={}",
                decl.getId(), resolvedType, verger.getId(), farmer.getId());
        eventPublisher.publishEvent(new DomainNotificationEvent(
                farmer.getUtilisateurId(),
                "DECLARATION_SOUMISE",
                "Votre déclaration " + decl.getId() + " (" + verger.getNom() + ") a été soumise.",
                "DECLARATION",
                decl.getId()
        ));
        return DeclarationResponse.from(decl);
    }

    public DeclarationResponse update(UserPrincipal principal, String id, UpdateDeclarationRequest req) {
        ProfilAgriculteur farmer = resolveFarmer(principal.getId());
        DeclarationCollecte decl = findOrThrow(id);
        assertOwner(farmer, decl);
        DeclarationStateMachine.assertModifiableByFarmer(decl);

        if (req.type() != null) {
            decl.setType(req.type());
        }
        decl.setQuantiteEstimee(req.quantiteEstimee());
        decl.setDateSouhaitee(req.dateSouhaitee());
        declarationRepo.save(decl);
        log.info("Declaration {} updated by farmer={}", decl.getId(), farmer.getId());
        return DeclarationResponse.from(decl);
    }

    public DeclarationResponse cancel(UserPrincipal principal, String id) {
        ProfilAgriculteur farmer = resolveFarmer(principal.getId());
        DeclarationCollecte decl = findOrThrow(id);
        assertOwner(farmer, decl);

        StatutDeclaration prev = decl.getStatutActuel();
        DeclarationStateMachine.transition(decl, StatutDeclaration.ANNULEE);
        declarationRepo.save(decl);
        log.info("Declaration {} {} -> ANNULEE by {}", decl.getId(), prev, farmer.getId());
        return DeclarationResponse.from(decl);
    }

    public DeclarationResponse validate(UserPrincipal manager, String id) {
        DeclarationCollecte decl = findOrThrow(id);
        StatutDeclaration prev = decl.getStatutActuel();
        DeclarationStateMachine.transition(decl, StatutDeclaration.VALIDEE);
        declarationRepo.save(decl);
        log.info("Declaration {} {} -> VALIDEE by {}", decl.getId(), prev, manager.getId());
        publishForDeclaration(decl, "DECLARATION_VALIDEE",
                "Votre déclaration " + decl.getId() + " a été validée.");
        return DeclarationResponse.from(decl);
    }

    public DeclarationResponse refuse(UserPrincipal manager, String id) {
        DeclarationCollecte decl = findOrThrow(id);
        StatutDeclaration prev = decl.getStatutActuel();
        DeclarationStateMachine.transition(decl, StatutDeclaration.REFUSEE);
        declarationRepo.save(decl);
        log.info("Declaration {} {} -> REFUSEE by {}", decl.getId(), prev, manager.getId());
        publishForDeclaration(decl, "DECLARATION_REFUSEE",
                "Votre déclaration " + decl.getId() + " a été refusée.");
        return DeclarationResponse.from(decl);
    }

    private void publishForDeclaration(DeclarationCollecte decl, String type, String message) {
        String userId = agriRepo.findById(decl.getAgriculteur().getId())
                .map(ProfilAgriculteur::getUtilisateurId)
                .orElse(decl.getAgriculteur().getId());
        eventPublisher.publishEvent(new DomainNotificationEvent(userId, type, message, "DECLARATION", decl.getId()));
    }

    private DeclarationCollecte findOrThrow(String id) {
        return declarationRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Declaration not found: " + id));
    }

    private ProfilAgriculteur resolveFarmer(String utilisateurId) {
        return agriRepo.findByUtilisateurId(utilisateurId)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Farmer profile not found"));
    }

    private void assertOwner(ProfilAgriculteur farmer, DeclarationCollecte decl) {
        if (!farmer.getId().equals(decl.getAgriculteur().getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "RG-01",
                    "Farmer " + farmer.getId() + " does not own declaration " + decl.getId());
        }
    }
}
