import { HttpErrorResponse } from '@angular/common/http';

export type Role = 'AGRICULTEUR' | 'RESPONSABLE' | 'ADMINISTRATEUR';
export type TypeResponsable = 'RESPONSABLE_COLLECTE' | 'RESPONSABLE_LOGISTIQUE' | 'CHEF_EQUIPE' | 'RESPONSABLE_PRESSOIR';
export type StatutCompte = 'EN_ATTENTE' | 'ACTIF' | 'SUSPENDU';

export interface UserSummary {
  id: string;
  nomComplet: string;
  email: string;
  role: Role;
  statutCompte: StatutCompte;
  typeResponsable?: TypeResponsable;
  region?: string;
  zoneAffectee?: string;
  numeroAdherent?: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInMs: number;
  user: UserSummary;
}

export interface PublicVerger {
  id: string;
  nom: string;
  zone: string;
  variete: string;
  statutRecolte: string;
  longitude: number;
  latitude: number;
  indiceMaturite?: string;
  rendementKgHa?: number;
}

export interface VergerDetail {
  id: string;
  nom: string;
  zone: string;
  variete: string;
  longitude: number;
  latitude: number;
  agriculteurId: string;
  statutRecolte: string;
  derniereMaturite?: { indice: string; dateSignalement: string };
  rendementActuel?: { kgHa: number; qualite?: string };
  historique: Array<{ date: string; quantite: number; qualite?: string }>;
}

export interface Declaration {
  id: string;
  verger: { id: string; nom: string; zone?: string };
  agriculteur: { id: string; numero?: string };
  type: 'PLANIFIEE' | 'URGENTE';
  quantiteEstimee: number;
  dateSouhaitee?: string;
  statutActuel: string;
  historiqueStatuts: Array<{ statut: string; date: string }>;
}

export interface Ressource {
  id: string;
  type: 'BENNE' | 'TRACTEUR' | 'MATERIEL' | 'OUVRIER';
  nom: string;
  capacite?: number;
  statut: 'DISPONIBLE' | 'INDISPONIBLE' | 'HORS_SERVICE';
  nomEntrepot?: string;
}

export interface Tournee {
  id: string;
  declarationId?: string;
  dateDebut: string;
  dateFin?: string;
  statut: string;
  chefEquipe?: { id: string; nom: string };
  vergerConcerne?: { id: string; nom: string };
  ressources: Array<{ ressourceId: string; type: string; nom?: string; capacite?: number }>;
}

export interface NotificationItem {
  id: string;
  type: string;
  message: string;
  statutEnvoi: string;
  lue: boolean;
  dateCreation: string;
}

export interface KpiItem {
  id: string;
  periode: string;
  typeKPI: 'RENDEMENT' | 'DELAI_COLLECTE' | 'TAUX_REMPLISSAGE';
  verger?: { id: string; nom: string };
  zone?: string;
  valeur: number;
  unite?: string;
}

export function extractErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error;
    if (body && typeof body === 'object') {
      if (body.fieldErrors && typeof body.fieldErrors === 'object') {
        const fields = Object.entries(body.fieldErrors)
          .map(([k, v]) => `${k}: ${v}`)
          .join('; ');
        if (fields) return `${body.message || 'Validation failed'} (${fields})`;
      }
      if (body.message) return body.message;
    }
    return `HTTP ${err.status}: ${err.statusText || 'Request failed'}`;
  }
  return 'Unexpected error';
}

export function extractFieldErrors(err: unknown): Record<string, string> {
  if (err instanceof HttpErrorResponse && err.error && typeof err.error === 'object') {
    const fe = err.error.fieldErrors;
    if (fe && typeof fe === 'object') {
      return fe as Record<string, string>;
    }
  }
  return {};
}
