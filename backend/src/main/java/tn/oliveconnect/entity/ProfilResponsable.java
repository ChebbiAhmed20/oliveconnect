package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import tn.oliveconnect.entity.enums.TypeResponsable;

@Document(collection = "profils_responsables")
public class ProfilResponsable {

    @Id
    private String id;
    private String utilisateurId;
    private TypeResponsable typeResponsable;
    private String zoneAffectee;
    private Integer demandesEnAttente;
    private EntrepotPrincipal entrepotPrincipal;
    private String nomPressoir;
    private Double capaciteTotale;
    private Double capaciteDisponible;

    public static class EntrepotPrincipal {
        private String nom;

        public EntrepotPrincipal() {
        }

        public EntrepotPrincipal(String nom) {
            this.nom = nom;
        }

        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(String utilisateurId) { this.utilisateurId = utilisateurId; }
    public TypeResponsable getTypeResponsable() { return typeResponsable; }
    public void setTypeResponsable(TypeResponsable typeResponsable) { this.typeResponsable = typeResponsable; }
    public String getZoneAffectee() { return zoneAffectee; }
    public void setZoneAffectee(String zoneAffectee) { this.zoneAffectee = zoneAffectee; }
    public Integer getDemandesEnAttente() { return demandesEnAttente; }
    public void setDemandesEnAttente(Integer demandesEnAttente) { this.demandesEnAttente = demandesEnAttente; }
    public EntrepotPrincipal getEntrepotPrincipal() { return entrepotPrincipal; }
    public void setEntrepotPrincipal(EntrepotPrincipal entrepotPrincipal) { this.entrepotPrincipal = entrepotPrincipal; }
    public String getNomPressoir() { return nomPressoir; }
    public void setNomPressoir(String nomPressoir) { this.nomPressoir = nomPressoir; }
    public Double getCapaciteTotale() { return capaciteTotale; }
    public void setCapaciteTotale(Double capaciteTotale) { this.capaciteTotale = capaciteTotale; }
    public Double getCapaciteDisponible() { return capaciteDisponible; }
    public void setCapaciteDisponible(Double capaciteDisponible) { this.capaciteDisponible = capaciteDisponible; }
}
