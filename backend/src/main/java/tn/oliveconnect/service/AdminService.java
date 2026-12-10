package tn.oliveconnect.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import tn.oliveconnect.dto.auth.UserSummaryResponse;
import tn.oliveconnect.entity.Utilisateur;
import tn.oliveconnect.entity.enums.StatutCompte;
import tn.oliveconnect.exception.ApiException;
import tn.oliveconnect.repository.UtilisateurRepository;

import java.util.List;

@Service
public class AdminService {

    private static final Logger log = LoggerFactory.getLogger(AdminService.class);

    private final UtilisateurRepository utilisateurRepo;
    private final AuthService authService;

    public AdminService(UtilisateurRepository utilisateurRepo, AuthService authService) {
        this.utilisateurRepo = utilisateurRepo;
        this.authService = authService;
    }

    public List<UserSummaryResponse> listUsers() {
        return utilisateurRepo.findAll().stream()
                .map(authService::toSummary)
                .toList();
    }

    public UserSummaryResponse updateStatus(String userId, StatutCompte newStatus, String adminId) {
        Utilisateur user = utilisateurRepo.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found: " + userId));
        StatutCompte previous = user.getStatutCompte();
        user.setStatutCompte(newStatus);
        utilisateurRepo.save(user);
        log.info("Utilisateur {} {} -> {} by {}", userId, previous, newStatus, adminId);
        return authService.toSummary(user);
    }
}
