import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'statusBadge', standalone: true })
export class StatusBadgePipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return 'badge';
    const ok = ['ACTIF', 'VALIDEE', 'TERMINEE', 'DISPONIBLE', 'OPTIMALE', 'PRET_A_RECOLTER', 'EXTRA', 'EXTRA_VIRGIN', 'ENVOYEE'];
    const warn = ['EN_ATTENTE', 'SOUMISE', 'PLANIFIEE', 'EN_COURS', 'INDISPONIBLE', 'A_REPLANIFIER', 'URGENTE', 'VIRGIN'];
    const danger = ['SUSPENDU', 'REFUSEE', 'ANNULEE', 'HORS_SERVICE', 'DEPASSEE', 'LAMPANTE', 'ECHEC', 'ARCHIVE'];

    if (ok.includes(value)) return 'badge badge-ok';
    if (warn.includes(value)) return 'badge badge-warn';
    if (danger.includes(value)) return 'badge badge-danger';
    return 'badge';
  }
}

export const FRENCH_STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: 'En attente',
  ACTIF: 'Actif',
  SUSPENDU: 'Suspendu',
  EN_PRODUCTION: 'En production',
  PRET_A_RECOLTER: 'Prêt à récolter',
  RECOLTE_EN_COURS: 'Récolte en cours',
  RECOLTE_TERMINEE: 'Récolte terminée',
  ARCHIVE: 'Archivé',
  SOUMISE: 'Soumise',
  VALIDEE: 'Validée',
  REFUSEE: 'Refusée',
  PLANIFIEE: 'Planifiée',
  EN_COURS: 'En cours',
  TERMINEE: 'Terminée',
  ANNULEE: 'Annulée',
  A_REPLANIFIER: 'À replanifier',
  URGENTE: 'Urgente',
  DISPONIBLE: 'Disponible',
  INDISPONIBLE: 'Indisponible',
  HORS_SERVICE: 'Hors service',
  ENVOYEE: 'Envoyée',
  ECHEC: 'Échec'
};
