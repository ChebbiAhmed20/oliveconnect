package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import tn.oliveconnect.entity.enums.Role;
import tn.oliveconnect.entity.enums.StatutCompte;

@Document(collection = "utilisateurs")
public class Utilisateur {

    @Id
    private String id;
    private String nomComplet;

    @Indexed(unique = true)
    private String email;

    private String motDePasseHash;
    private Role role;
    private StatutCompte statutCompte;

    public Utilisateur() {
    }

    public Utilisateur(String id, String nomComplet, String email, String motDePasseHash,
                       Role role, StatutCompte statutCompte) {
        this.id = id;
        this.nomComplet = nomComplet;
        this.email = email;
        this.motDePasseHash = motDePasseHash;
        this.role = role;
        this.statutCompte = statutCompte;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getNomComplet() { return nomComplet; }
    public void setNomComplet(String nomComplet) { this.nomComplet = nomComplet; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMotDePasseHash() { return motDePasseHash; }
    public void setMotDePasseHash(String motDePasseHash) { this.motDePasseHash = motDePasseHash; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    public StatutCompte getStatutCompte() { return statutCompte; }
    public void setStatutCompte(StatutCompte statutCompte) { this.statutCompte = statutCompte; }
}
