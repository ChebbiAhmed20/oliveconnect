package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import tn.oliveconnect.entity.enums.StatutTournee;
import tn.oliveconnect.entity.enums.TypeRessource;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "tournees")
public class Tournee implements ComposantRessource {

    @Id
    private String id;
    private String declarationId;
    private Instant dateDebut;
    private Instant dateFin;
    private StatutTournee statut;
    private ChefEquipeRef chefEquipe;
    private VergerRef vergerConcerne;
    private List<RessourceAffectee> ressources = new ArrayList<>();
    private String chefEquipeId;
    private String responsableCollecteId;

    @Version
    private Integer version;

    public static class ChefEquipeRef {
        @Field("id")
        private String id;
        private String nom;

        public ChefEquipeRef() {}
        public ChefEquipeRef(String id, String nom) {
            this.id = id;
            this.nom = nom;
        }
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }
    }

    public static class VergerRef {
        @Field("id")
        private String id;
        private String nom;

        public VergerRef() {}
        public VergerRef(String id, String nom) {
            this.id = id;
            this.nom = nom;
        }
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }
    }

    public static class RessourceAffectee {
        private String ressourceId;
        private TypeRessource type;
        private String nom;
        private Double capacite;

        public RessourceAffectee() {}
        public RessourceAffectee(String ressourceId, TypeRessource type, String nom, Double capacite) {
            this.ressourceId = ressourceId;
            this.type = type;
            this.nom = nom;
            this.capacite = capacite;
        }
        public String getRessourceId() { return ressourceId; }
        public void setRessourceId(String ressourceId) { this.ressourceId = ressourceId; }
        public TypeRessource getType() { return type; }
        public void setType(TypeRessource type) { this.type = type; }
        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }
        public Double getCapacite() { return capacite; }
        public void setCapacite(Double capacite) { this.capacite = capacite; }
    }

    @Override
    public double getCapaciteTotale() {
        return ressources.stream()
                .filter(r -> r.getType() == TypeRessource.BENNE && r.getCapacite() != null)
                .mapToDouble(RessourceAffectee::getCapacite)
                .sum();
    }

    @Override
    public boolean estDisponible() {
        return statut == StatutTournee.TERMINEE || statut == StatutTournee.ANNULEE;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getDeclarationId() { return declarationId; }
    public void setDeclarationId(String declarationId) { this.declarationId = declarationId; }
    public Instant getDateDebut() { return dateDebut; }
    public void setDateDebut(Instant dateDebut) { this.dateDebut = dateDebut; }
    public Instant getDateFin() { return dateFin; }
    public void setDateFin(Instant dateFin) { this.dateFin = dateFin; }
    public StatutTournee getStatut() { return statut; }
    public void setStatut(StatutTournee statut) { this.statut = statut; }
    public ChefEquipeRef getChefEquipe() { return chefEquipe; }
    public void setChefEquipe(ChefEquipeRef chefEquipe) { this.chefEquipe = chefEquipe; }
    public VergerRef getVergerConcerne() { return vergerConcerne; }
    public void setVergerConcerne(VergerRef vergerConcerne) { this.vergerConcerne = vergerConcerne; }
    public List<RessourceAffectee> getRessources() { return ressources; }
    public void setRessources(List<RessourceAffectee> ressources) { this.ressources = ressources; }
    public String getChefEquipeId() { return chefEquipeId; }
    public void setChefEquipeId(String chefEquipeId) { this.chefEquipeId = chefEquipeId; }
    public String getResponsableCollecteId() { return responsableCollecteId; }
    public void setResponsableCollecteId(String responsableCollecteId) { this.responsableCollecteId = responsableCollecteId; }
    public Integer getVersion() { return version; }
    public void setVersion(Integer version) { this.version = version; }
}
