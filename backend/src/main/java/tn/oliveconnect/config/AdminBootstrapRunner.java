package tn.oliveconnect.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import tn.oliveconnect.entity.Administrateur;
import tn.oliveconnect.entity.Utilisateur;
import tn.oliveconnect.entity.enums.Role;
import tn.oliveconnect.entity.enums.StatutCompte;
import tn.oliveconnect.repository.AdministrateurRepository;
import tn.oliveconnect.repository.UtilisateurRepository;

import java.util.List;
import java.util.UUID;

/**
 * Bootstraps the initial active administrator account from environment variables
 * on startup when configured and not already present.
 */
@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UtilisateurRepository utilisateurRepo;
    private final AdministrateurRepository adminRepo;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;
    private final String adminName;

    public AdminBootstrapRunner(
            UtilisateurRepository utilisateurRepo,
            AdministrateurRepository adminRepo,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.email:}") String adminEmail,
            @Value("${app.admin.password:}") String adminPassword,
            @Value("${app.admin.name:Administrateur OliveConnect}") String adminName) {
        this.utilisateurRepo = utilisateurRepo;
        this.adminRepo = adminRepo;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.adminName = adminName;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            log.info("Admin bootstrap skipped: ADMIN_EMAIL or ADMIN_PASSWORD not configured");
            return;
        }
        String normalizedEmail = adminEmail.trim().toLowerCase();
        if (utilisateurRepo.existsByEmail(normalizedEmail)) {
            log.info("Admin bootstrap skipped: account already exists for email={}", normalizedEmail);
            return;
        }
        String displayName = (adminName == null || adminName.isBlank())
                ? "Administrateur OliveConnect"
                : adminName.trim();
        String userId = "USR_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Utilisateur user = new Utilisateur(
                userId,
                displayName,
                normalizedEmail,
                passwordEncoder.encode(adminPassword),
                Role.ADMINISTRATEUR,
                StatutCompte.ACTIF
        );
        utilisateurRepo.save(user);

        Administrateur admin = new Administrateur();
        admin.setId("ADM_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        admin.setUtilisateurId(userId);
        admin.setNiveauAdmin("SUPER_ADMIN");
        admin.setPermissions(List.of("GERER_COMPTES", "SUPERVISER_SERVEUR"));
        adminRepo.save(admin);

        log.info("Bootstrapped initial administrator account id={} email={}", userId, normalizedEmail);
    }
}
