import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Ressource, extractErrorMessage, extractFieldErrors } from '../../core/models';
import { OcBranch } from '../../shared/art/oc-branch';
import { FRENCH_STATUS_LABELS, StatusBadgePipe } from '../../shared/pipes/status-badge.pipe';
import { UI_STYLES } from '../../shared/ui-styles';

const TYPE_LABELS: Record<string, string> = {
  BENNE: 'Benne', TRACTEUR: 'Tracteur', OUVRIER: 'Ouvrier', MATERIEL: 'Matériel'
};

@Component({
  selector: 'app-resources',
  standalone: true,
  imports: [CommonModule, FormsModule, OcBranch, StatusBadgePipe],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <p class="note">Logistique (F3)</p>
          <h1>Ressources</h1>
          <p class="sub">{{ canEdit ? 'Ajoutez les équipements et gérez leur disponibilité.' : 'Consultez les ressources disponibles.' }}</p>
        </div>
      </header>

      <p *ngIf="error" class="banner error" role="alert">{{ error }}</p>
      <p *ngIf="success" class="banner ok" role="status">{{ success }}</p>

      <section class="card form-card" *ngIf="canEdit">
        <oc-branch class="deco" aria-hidden="true" />
        <h2>Ajouter une ressource</h2>
        <form (ngSubmit)="create()" class="form" novalidate>
          <div class="form-grid">
            <label>
              Type
              <select [(ngModel)]="type" name="type" required>
                <option value="BENNE">Benne</option>
                <option value="TRACTEUR">Tracteur</option>
                <option value="MATERIEL">Matériel</option>
                <option value="OUVRIER">Ouvrier</option>
              </select>
            </label>
            <label>
              Nom
              <input [(ngModel)]="nom" name="nom" placeholder="Benne 8T" required />
              <span *ngIf="fieldErrors['nom']" class="field-error">{{ fieldErrors['nom'] }}</span>
            </label>
            <label>
              Capacité (kg)
              <input type="number" min="0" [(ngModel)]="capacite" name="capacite" />
            </label>
            <label>
              Entrepôt
              <input [(ngModel)]="nomEntrepot" name="nomEntrepot" placeholder="Entrepôt Central Sfax" />
            </label>
          </div>
          <div><button class="btn" type="submit" [disabled]="loading">{{ loading ? 'Ajout…' : 'Ajouter' }}</button></div>
        </form>
      </section>

      <section class="card">
        <div class="row" style="justify-content: space-between; margin-bottom: 12px;">
          <h2>{{ filtered.length }} ressource(s)</h2>
          <select [(ngModel)]="filterType" (ngModelChange)="applyFilter()" style="min-height: 40px;">
            <option value="">Tous les types</option>
            <option value="BENNE">Benne</option>
            <option value="TRACTEUR">Tracteur</option>
            <option value="MATERIEL">Matériel</option>
            <option value="OUVRIER">Ouvrier</option>
          </select>
        </div>

        <div class="table-wrap" *ngIf="filtered.length > 0">
          <table>
            <thead>
              <tr><th>Nom</th><th>Type</th><th>Capacité</th><th>Entrepôt</th><th>Statut</th><th *ngIf="canEdit">Actions</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let r of filtered">
                <td><strong>{{ r.nom }}</strong></td>
                <td>{{ typeLabel(r.type) }}</td>
                <td>{{ r.capacite != null ? r.capacite + ' kg' : '—' }}</td>
                <td>{{ r.nomEntrepot || '—' }}</td>
                <td><span [class]="r.statut | statusBadge">{{ label(r.statut) }}</span></td>
                <td *ngIf="canEdit">
                  <div class="row">
                    <button *ngIf="r.statut !== 'DISPONIBLE'" class="btn sm outline" type="button" (click)="setStatus(r.id, 'DISPONIBLE')">Disponible</button>
                    <button *ngIf="r.statut !== 'HORS_SERVICE'" class="btn sm danger" type="button" (click)="setStatus(r.id, 'HORS_SERVICE')">Hors service</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p *ngIf="filtered.length === 0" class="empty">Aucune ressource enregistrée.</p>
      </section>
    </div>
  `,
  styles: [UI_STYLES, `
    .form-card { position: relative; overflow: hidden; }
    .deco { position: absolute; right: -24px; top: -16px; width: 130px; opacity: 0.22; pointer-events: none; }
    .form { display: flex; flex-direction: column; gap: 14px; }
    .form-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
    @media (max-width: 900px) { .form-grid { grid-template-columns: 1fr; } }
  `]
})
export class ResourcesComponent implements OnInit {
  resources: Ressource[] = [];
  filtered: Ressource[] = [];
  filterType = '';
  type = 'BENNE';
  nom = '';
  capacite: number | null = 2000;
  nomEntrepot = 'Entrepôt Central Sfax';
  loading = false;
  error = '';
  success = '';
  fieldErrors: Record<string, string> = {};

  constructor(private api: ApiService, public auth: AuthService) {}

  get canEdit(): boolean { return this.auth.hasAnyRole(['RESPONSABLE_LOGISTIQUE']); }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getResources().subscribe({
      next: (r) => { this.resources = r; this.applyFilter(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  applyFilter(): void {
    this.filtered = this.filterType
      ? this.resources.filter((r) => r.type === this.filterType)
      : this.resources;
  }

  create(): void {
    this.error = '';
    this.success = '';
    this.fieldErrors = {};
    this.loading = true;
    this.api.createResource({ type: this.type, nom: this.nom, capacite: this.capacite, nomEntrepot: this.nomEntrepot }).subscribe({
      next: (r) => {
        this.loading = false;
        this.nom = '';
        this.success = `Ressource « ${r.nom} » ajoutée.`;
        this.load();
      },
      error: (err) => {
        this.loading = false;
        this.error = extractErrorMessage(err);
        this.fieldErrors = extractFieldErrors(err);
      }
    });
  }

  setStatus(id: string, statut: string): void {
    this.error = '';
    this.api.updateResourceStatus(id, statut).subscribe({
      next: () => { this.success = 'Statut mis à jour.'; this.load(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  typeLabel(t: string): string { return TYPE_LABELS[t] ?? t; }
  label(s: string): string { return FRENCH_STATUS_LABELS[s] ?? s; }
}
