package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "administrateurs")
public class Administrateur {

    @Id
    private String id;
    private String utilisateurId;
    private String niveauAdmin;
    private List<String> permissions;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(String utilisateurId) { this.utilisateurId = utilisateurId; }
    public String getNiveauAdmin() { return niveauAdmin; }
    public void setNiveauAdmin(String niveauAdmin) { this.niveauAdmin = niveauAdmin; }
    public List<String> getPermissions() { return permissions; }
    public void setPermissions(List<String> permissions) { this.permissions = permissions; }
}
