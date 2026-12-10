package tn.oliveconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;

@Document(collection = "notifications")
public class Notification {

    @Id
    private String id;
    private String destinataireId;
    private String type;
    private String message;
    private Reference reference;
    private String canal;
    private String statutEnvoi;
    private int tentatives;
    private boolean lue;
    private Instant dateCreation;

    public static class Reference {
        private String type;
        @Field("id")
        private String id;

        public Reference() {}
        public Reference(String type, String id) {
            this.type = type;
            this.id = id;
        }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getDestinataireId() { return destinataireId; }
    public void setDestinataireId(String destinataireId) { this.destinataireId = destinataireId; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Reference getReference() { return reference; }
    public void setReference(Reference reference) { this.reference = reference; }
    public String getCanal() { return canal; }
    public void setCanal(String canal) { this.canal = canal; }
    public String getStatutEnvoi() { return statutEnvoi; }
    public void setStatutEnvoi(String statutEnvoi) { this.statutEnvoi = statutEnvoi; }
    public int getTentatives() { return tentatives; }
    public void setTentatives(int tentatives) { this.tentatives = tentatives; }
    public boolean isLue() { return lue; }
    public void setLue(boolean lue) { this.lue = lue; }
    public Instant getDateCreation() { return dateCreation; }
    public void setDateCreation(Instant dateCreation) { this.dateCreation = dateCreation; }
}
