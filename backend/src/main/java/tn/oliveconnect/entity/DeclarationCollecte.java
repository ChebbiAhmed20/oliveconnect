package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import tn.oliveconnect.entity.enums.StatutDeclaration;
import tn.oliveconnect.entity.enums.TypeDeclaration;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "declarations_collecte")
public class DeclarationCollecte {

    @Id
    private String id;
    private VergerRef verger;
    private AgriculteurRef agriculteur;
    private TypeDeclaration type;
    private Double quantiteEstimee;
    private Instant dateSouhaitee;
    private StatutDeclaration statutActuel;
    private List<StatutHistorique> historiqueStatuts = new ArrayList<>();

    public static class VergerRef {
        @Field("id")
        private String id;
        private String nom;
        private String zone;

        public VergerRef() {}
        public VergerRef(String id, String nom, String zone) {
            this.id = id;
            this.nom = nom;
            this.zone = zone;
        }
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }
        public String getZone() { return zone; }
        public void setZone(String zone) { this.zone = zone; }
    }

    public static class AgriculteurRef {
        @Field("id")
        private String id;
        private String numero;

        public AgriculteurRef() {}
        public AgriculteurRef(String id, String numero) {
            this.id = id;
            this.numero = numero;
        }
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getNumero() { return numero; }
        public void setNumero(String numero) { this.numero = numero; }
    }

    public static class StatutHistorique {
        private StatutDeclaration statut;
        private Instant date;

        public StatutHistorique() {}
        public StatutHistorique(StatutDeclaration statut, Instant date) {
            this.statut = statut;
            this.date = date;
        }
        public StatutDeclaration getStatut() { return statut; }
        public void setStatut(StatutDeclaration statut) { this.statut = statut; }
        public Instant getDate() { return date; }
        public void setDate(Instant date) { this.date = date; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public VergerRef getVerger() { return verger; }
    public void setVerger(VergerRef verger) { this.verger = verger; }
    public AgriculteurRef getAgriculteur() { return agriculteur; }
    public void setAgriculteur(AgriculteurRef agriculteur) { this.agriculteur = agriculteur; }
    public TypeDeclaration getType() { return type; }
    public void setType(TypeDeclaration type) { this.type = type; }
    public Double getQuantiteEstimee() { return quantiteEstimee; }
    public void setQuantiteEstimee(Double quantiteEstimee) { this.quantiteEstimee = quantiteEstimee; }
    public Instant getDateSouhaitee() { return dateSouhaitee; }
    public void setDateSouhaitee(Instant dateSouhaitee) { this.dateSouhaitee = dateSouhaitee; }
    public StatutDeclaration getStatutActuel() { return statutActuel; }
    public void setStatutActuel(StatutDeclaration statutActuel) { this.statutActuel = statutActuel; }
    public List<StatutHistorique> getHistoriqueStatuts() { return historiqueStatuts; }
    public void setHistoriqueStatuts(List<StatutHistorique> historiqueStatuts) { this.historiqueStatuts = historiqueStatuts; }
}
