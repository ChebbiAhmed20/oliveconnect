package tn.oliveconnect.entity;

/**
 * Composite pattern interface for simple resources and tour aggregates (report §7).
 */
public interface ComposantRessource {
    double getCapaciteTotale();
    boolean estDisponible();
}
