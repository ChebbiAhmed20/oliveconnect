package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "profils_agriculteurs")
public class ProfilAgriculteur {

    @Id
    private String id;
    private String utilisateurId;
    private String numeroAdherent;
    private String region;

    public ProfilAgriculteur() {
    }

    public ProfilAgriculteur(String id, String utilisateurId, String numeroAdherent, String region) {
        this.id = id;
        this.utilisateurId = utilisateurId;
        this.numeroAdherent = numeroAdherent;
        this.region = region;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(String utilisateurId) { this.utilisateurId = utilisateurId; }
    public String getNumeroAdherent() { return numeroAdherent; }
    public void setNumeroAdherent(String numeroAdherent) { this.numeroAdherent = numeroAdherent; }
    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }
}
