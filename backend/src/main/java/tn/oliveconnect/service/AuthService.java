package tn.oliveconnect.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import tn.oliveconnect.dto.auth.AuthResponse;
import tn.oliveconnect.dto.auth.LoginRequest;
import tn.oliveconnect.dto.auth.RegisterRequest;
import tn.oliveconnect.dto.auth.UserSummaryResponse;
import tn.oliveconnect.entity.ProfilAgriculteur;
import tn.oliveconnect.entity.ProfilResponsable;
import tn.oliveconnect.entity.Utilisateur;
import tn.oliveconnect.entity.enums.Role;
import tn.oliveconnect.entity.enums.StatutCompte;
import tn.oliveconnect.entity.enums.TypeResponsable;
import tn.oliveconnect.exception.ApiException;
import tn.oliveconnect.repository.ProfilAgriculteurRepository;
import tn.oliveconnect.repository.ProfilResponsableRepository;
import tn.oliveconnect.repository.UtilisateurRepository;
import tn.oliveconnect.security.JwtService;

import java.util.UUID;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UtilisateurRepository utilisateurRepo;
    private final ProfilAgriculteurRepository agriRepo;
    private final ProfilResponsableRepository respRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UtilisateurRepository utilisateurRepo,
                       ProfilAgriculteurRepository agriRepo,
                       ProfilResponsableRepository respRepo,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.utilisateurRepo = utilisateurRepo;
        this.agriRepo = agriRepo;
        this.respRepo = respRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public UserSummaryResponse register(RegisterRequest req) {
        if (req.role() == Role.ADMINISTRATEUR) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Administrator accounts cannot self-register");
        }
        if (req.role() == Role.RESPONSABLE && req.typeResponsable() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "typeResponsable is required for RESPONSABLE role");
        }
        String email = req.email().trim().toLowerCase();
        if (utilisateurRepo.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already registered");
        }

        String userId = "USR_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Utilisateur user = new Utilisateur(
                userId,
                req.nomComplet().trim(),
                email,
                passwordEncoder.encode(req.password()),
                req.role(),
                StatutCompte.EN_ATTENTE
        );
        utilisateurRepo.save(user);

        if (req.role() == Role.AGRICULTEUR) {
            String region = (req.region() == null || req.region().isBlank()) ? "Sfax" : req.region().trim();
            String adherent = "ADH-" + (2026000 + Math.abs(userId.hashCode() % 9000) + 100);
            agriRepo.save(new ProfilAgriculteur(
                    "AGRI_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                    userId,
                    adherent,
                    region
            ));
        } else if (req.role() == Role.RESPONSABLE) {
            ProfilResponsable resp = new ProfilResponsable();
            resp.setId("RESP_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            resp.setUtilisateurId(userId);
            resp.setTypeResponsable(req.typeResponsable());
            resp.setZoneAffectee((req.zoneAffectee() == null || req.zoneAffectee().isBlank()) ? "Sfax" : req.zoneAffectee().trim());
            if (req.typeResponsable() == TypeResponsable.RESPONSABLE_COLLECTE) {
                resp.setDemandesEnAttente(0);
            }
            respRepo.save(resp);
        }

        log.info("Account registered userId={} role={} statut=EN_ATTENTE", userId, req.role());
        return toSummary(user);
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        Utilisateur user = utilisateurRepo.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(req.password(), user.getMotDePasseHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        if (user.getStatutCompte() != StatutCompte.ACTIF) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Account status is " + user.getStatutCompte() + "; activation required");
        }

        UserSummaryResponse summary = toSummary(user);
        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole(), summary.typeResponsable());
        log.info("User logged in userId={} role={}", user.getId(), user.getRole());
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), summary);
    }

    public UserSummaryResponse getCurrentUser(String userId) {
        Utilisateur user = utilisateurRepo.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return toSummary(user);
    }

    public UserSummaryResponse toSummary(Utilisateur user) {
        TypeResponsable typeResp = null;
        String region = null;
        String zone = null;
        String adherent = null;

        if (user.getRole() == Role.AGRICULTEUR) {
            var p = agriRepo.findByUtilisateurId(user.getId()).orElse(null);
            if (p != null) {
                region = p.getRegion();
                adherent = p.getNumeroAdherent();
            }
        } else if (user.getRole() == Role.RESPONSABLE) {
            var p = respRepo.findByUtilisateurId(user.getId()).orElse(null);
            if (p != null) {
                typeResp = p.getTypeResponsable();
                zone = p.getZoneAffectee();
            }
        }
        return new UserSummaryResponse(
                user.getId(),
                user.getNomComplet(),
                user.getEmail(),
                user.getRole(),
                user.getStatutCompte(),
                typeResp,
                region,
                zone,
                adherent
        );
    }
}
