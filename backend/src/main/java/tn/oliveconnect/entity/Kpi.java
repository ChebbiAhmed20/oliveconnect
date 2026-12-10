package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import tn.oliveconnect.entity.enums.TypeKPI;

@Document(collection = "kpis")
public class Kpi {

    @Id
    private String id;
    private String periode;
    private TypeKPI typeKPI;
    private VergerRef verger;
    private String zone;
    private Double valeur;
    private String unite;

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

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getPeriode() { return periode; }
    public void setPeriode(String periode) { this.periode = periode; }
    public TypeKPI getTypeKPI() { return typeKPI; }
    public void setTypeKPI(TypeKPI typeKPI) { this.typeKPI = typeKPI; }
    public VergerRef getVerger() { return verger; }
    public void setVerger(VergerRef verger) { this.verger = verger; }
    public String getZone() { return zone; }
    public void setZone(String zone) { this.zone = zone; }
    public Double getValeur() { return valeur; }
    public void setValeur(Double valeur) { this.valeur = valeur; }
    public String getUnite() { return unite; }
    public void setUnite(String unite) { this.unite = unite; }
}
