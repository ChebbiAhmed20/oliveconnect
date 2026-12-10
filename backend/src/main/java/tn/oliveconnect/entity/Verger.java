package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.data.mongodb.core.mapping.Document;
import tn.oliveconnect.entity.enums.IndiceMaturite;
import tn.oliveconnect.entity.enums.StatutRecolte;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "vergers")
public class Verger {

    @Id
    private String id;
    private String nom;
    private String zone;
    private String variete;
    private GeoJsonPoint localisation;
    private String agriculteurId;
    private StatutRecolte statutRecolte;
    private Maturite derniereMaturite;
    private Rendement rendementActuel;
    private List<HistoriqueCollecte> historique = new ArrayList<>();

    public static class Maturite {
        private IndiceMaturite indice;
        private Instant dateSignalement;

        public Maturite() {}

        public Maturite(IndiceMaturite indice, Instant dateSignalement) {
            this.indice = indice;
            this.dateSignalement = dateSignalement;
        }

        public IndiceMaturite getIndice() { return indice; }
        public void setIndice(IndiceMaturite indice) { this.indice = indice; }
        public Instant getDateSignalement() { return dateSignalement; }
        public void setDateSignalement(Instant dateSignalement) { this.dateSignalement = dateSignalement; }
    }

    public static class Rendement {
        private Double kgHa;
        private String qualite;

        public Rendement() {}

        public Rendement(Double kgHa, String qualite) {
            this.kgHa = kgHa;
            this.qualite = qualite;
        }

        public Double getKgHa() { return kgHa; }
        public void setKgHa(Double kgHa) { this.kgHa = kgHa; }
        public String getQualite() { return qualite; }
        public void setQualite(String qualite) { this.qualite = qualite; }
    }

    public static class HistoriqueCollecte {
        private Instant date;
        private Double quantite;
        private String qualite;

        public HistoriqueCollecte() {}

        public HistoriqueCollecte(Instant date, Double quantite, String qualite) {
            this.date = date;
            this.quantite = quantite;
            this.qualite = qualite;
        }

        public Instant getDate() { return date; }
        public void setDate(Instant date) { this.date = date; }
        public Double getQuantite() { return quantite; }
        public void setQuantite(Double quantite) { this.quantite = quantite; }
        public String getQualite() { return qualite; }
        public void setQualite(String qualite) { this.qualite = qualite; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getZone() { return zone; }
    public void setZone(String zone) { this.zone = zone; }
    public String getVariete() { return variete; }
    public void setVariete(String variete) { this.variete = variete; }
    public GeoJsonPoint getLocalisation() { return localisation; }
    public void setLocalisation(GeoJsonPoint localisation) { this.localisation = localisation; }
    public String getAgriculteurId() { return agriculteurId; }
    public void setAgriculteurId(String agriculteurId) { this.agriculteurId = agriculteurId; }
    public StatutRecolte getStatutRecolte() { return statutRecolte; }
    public void setStatutRecolte(StatutRecolte statutRecolte) { this.statutRecolte = statutRecolte; }
    public Maturite getDerniereMaturite() { return derniereMaturite; }
    public void setDerniereMaturite(Maturite derniereMaturite) { this.derniereMaturite = derniereMaturite; }
    public Rendement getRendementActuel() { return rendementActuel; }
    public void setRendementActuel(Rendement rendementActuel) { this.rendementActuel = rendementActuel; }
    public List<HistoriqueCollecte> getHistorique() { return historique; }
    public void setHistorique(List<HistoriqueCollecte> historique) { this.historique = historique; }
}
