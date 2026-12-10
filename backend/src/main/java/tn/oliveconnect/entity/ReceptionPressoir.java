package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "receptions_pressoir")
public class ReceptionPressoir {

    @Id
    private String id;
    private String tourneeId;
    private String vergerNom;
    private Double poidsTotalKg;
    private String qualite;
    private Instant dateReception;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTourneeId() { return tourneeId; }
    public void setTourneeId(String tourneeId) { this.tourneeId = tourneeId; }
    public String getVergerNom() { return vergerNom; }
    public void setVergerNom(String vergerNom) { this.vergerNom = vergerNom; }
    public Double getPoidsTotalKg() { return poidsTotalKg; }
    public void setPoidsTotalKg(Double poidsTotalKg) { this.poidsTotalKg = poidsTotalKg; }
    public String getQualite() { return qualite; }
    public void setQualite(String qualite) { this.qualite = qualite; }
    public Instant getDateReception() { return dateReception; }
    public void setDateReception(Instant dateReception) { this.dateReception = dateReception; }
}
