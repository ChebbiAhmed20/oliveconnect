package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.mapping.Document;
import tn.oliveconnect.entity.enums.StatutRessource;
import tn.oliveconnect.entity.enums.TypeRessource;

@Document(collection = "ressources")
public class Ressource implements ComposantRessource {

    @Id
    private String id;
    private TypeRessource type;
    private String nom;
    private Double capacite;
    private StatutRessource statut;
    private String gestionnaireId;
    private String nomEntrepot;

    @Version
    private Integer version;

    @Override
    public double getCapaciteTotale() {
        return capacite != null ? capacite : 0.0;
    }

    @Override
    public boolean estDisponible() {
        return statut == StatutRessource.DISPONIBLE;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public TypeRessource getType() { return type; }
    public void setType(TypeRessource type) { this.type = type; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public Double getCapacite() { return capacite; }
    public void setCapacite(Double capacite) { this.capacite = capacite; }
    public StatutRessource getStatut() { return statut; }
    public void setStatut(StatutRessource statut) { this.statut = statut; }
    public String getGestionnaireId() { return gestionnaireId; }
    public void setGestionnaireId(String gestionnaireId) { this.gestionnaireId = gestionnaireId; }
    public String getNomEntrepot() { return nomEntrepot; }
    public void setNomEntrepot(String nomEntrepot) { this.nomEntrepot = nomEntrepot; }
    public Integer getVersion() { return version; }
    public void setVersion(Integer version) { this.version = version; }
}
