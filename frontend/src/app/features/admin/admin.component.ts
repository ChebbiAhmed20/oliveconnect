import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { UserSummary, extractErrorMessage } from '../../core/models';
import { FRENCH_STATUS_LABELS, StatusBadgePipe } from '../../shared/pipes/status-badge.pipe';
import { UI_STYLES } from '../../shared/ui-styles';

const ROLE_LABELS: Record<string, string> = {
  ADMINISTRATEUR: 'Administrateur',
  AGRICULTEUR: 'Agriculteur',
  RESPONSABLE: 'Responsable',
  RESPONSABLE_COLLECTE: 'Resp. Collecte',
  RESPONSABLE_LOGISTIQUE: 'Resp. Logistique',
  RESPONSABLE_PRESSOIR: 'Resp. Pressoir',
  CHEF_EQUIPE: "Chef d'équipe"
};

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgePipe],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <p class="note">Administration</p>
          <h1>Gestion des comptes</h1>
          <p class="sub">Activez les inscriptions en attente, suspendez ou réactivez les comptes.</p>
        </div>
        <a routerLink="/dashboard" class="btn outline">Consulter les KPI</a>
      </header>

      <p *ngIf="error" class="banner error" role="alert">{{ error }}</p>
      <p *ngIf="success" class="banner ok" role="status">{{ success }}</p>

      <div class="stats">
        <div class="stat sage"><span class="stat-v">{{ users.length }}</span><span class="stat-k">comptes</span></div>
        <div class="stat sand"><span class="stat-v">{{ countBy('EN_ATTENTE') }}</span><span class="stat-k">en attente</span></div>
        <div class="stat paper"><span class="stat-v">{{ countBy('ACTIF') }}</span><span class="stat-k">actifs</span></div>
        <div class="stat paper"><span class="stat-v">{{ countBy('SUSPENDU') }}</span><span class="stat-k">suspendus</span></div>
      </div>

      <section class="card">
        <div class="toolbar">
          <label>
            Rechercher
            <input type="search" [(ngModel)]="query" placeholder="Nom ou e-mail" />
          </label>
          <label>
            Rôle
            <select [(ngModel)]="roleFilter">
              <option value="TOUS">Tous les rôles</option>
              <option value="AGRICULTEUR">Agriculteur</option>
              <option value="RESPONSABLE">Responsable</option>
              <option value="ADMINISTRATEUR">Administrateur</option>
            </select>
          </label>
        </div>

        <div class="chips" role="group" aria-label="Filtrer par statut">
          <button type="button" class="chip" [class.on]="statusFilter === 'TOUS'" (click)="statusFilter = 'TOUS'">Tous</button>
          <button type="button" class="chip" [class.on]="statusFilter === 'EN_ATTENTE'" (click)="statusFilter = 'EN_ATTENTE'">En attente</button>
          <button type="button" class="chip" [class.on]="statusFilter === 'ACTIF'" (click)="statusFilter = 'ACTIF'">Actifs</button>
          <button type="button" class="chip" [class.on]="statusFilter === 'SUSPENDU'" (click)="statusFilter = 'SUSPENDU'">Suspendus</button>
        </div>

        <div class="table-wrap" *ngIf="filtered.length > 0">
          <table>
            <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Statut</th><th>Actions</th></tr></thead>
            <tbody>
              <tr *ngFor="let u of filtered">
                <td><strong>{{ u.nomComplet }}</strong></td>
                <td>{{ u.email }}</td>
                <td>{{ roleLabel(u.typeResponsable ?? u.role) }}</td>
                <td><span [class]="u.statutCompte | statusBadge">{{ label(u.statutCompte) }}</span></td>
                <td>
                  <div class="row">
                    <button *ngIf="u.statutCompte !== 'ACTIF'" class="btn sm" type="button" (click)="setStatus(u.id, 'ACTIF')">Activer</button>
                    <button *ngIf="u.statutCompte === 'ACTIF'" class="btn sm danger" type="button" (click)="setStatus(u.id, 'SUSPENDU')">Suspendre</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p *ngIf="filtered.length === 0" class="empty">Aucun compte ne correspond.</p>
      </section>
    </div>
  `,
  styles: [UI_STYLES, `
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
    .stat { padding: 16px 20px; border-radius: var(--hand-r2); border: 1.3px solid rgba(107, 74, 50, .4); display: flex; flex-direction: column; }
    .stat.sage { background: var(--sage-soft); }
    .stat.sand { background: var(--sand); }
    .stat.paper { background: var(--paper-soft); }
    .stat-v { font-family: var(--font-display); font-size: 2rem; color: var(--olive-deep); line-height: 1.1; }
    .stat-k { font-family: var(--font-hand); font-size: 1.2rem; color: var(--muted); }
    .toolbar { display: grid; grid-template-columns: 1.4fr 1fr; gap: 14px; margin-bottom: 14px; }
    .chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .chip { min-height: 38px; padding: 0 16px; border-radius: 999px; border: 1.3px solid var(--brown); background: transparent; cursor: pointer; font-family: var(--font-display); font-style: italic; font-size: 1.05rem; color: var(--ink); }
    .chip.on { background: var(--olive); color: var(--paper-soft); border-color: var(--olive-deep); }
    @media (max-width: 820px) { .stats, .toolbar { grid-template-columns: 1fr; } }
  `]
})
export class AdminComponent implements OnInit {
  users: UserSummary[] = [];
  query = '';
  roleFilter = 'TOUS';
  statusFilter = 'TOUS';
  error = '';
  success = '';

  constructor(private api: ApiService) {}

  get filtered(): UserSummary[] {
    const q = this.query.trim().toLowerCase();
    return this.users.filter((u) => {
      if (this.roleFilter !== 'TOUS' && u.role !== this.roleFilter) return false;
      if (this.statusFilter !== 'TOUS' && u.statutCompte !== this.statusFilter) return false;
      if (q && !u.nomComplet.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getUsers().subscribe({
      next: (u) => (this.users = u),
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  setStatus(id: string, status: string): void {
    this.error = '';
    this.api.updateUserStatus(id, status).subscribe({
      next: () => { this.success = `Statut mis à jour (${this.label(status)}).`; this.load(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  countBy(s: string): number { return this.users.filter((u) => u.statutCompte === s).length; }
  roleLabel(r: string): string { return ROLE_LABELS[r] ?? r; }
  label(s: string): string { return FRENCH_STATUS_LABELS[s] ?? s; }
}
