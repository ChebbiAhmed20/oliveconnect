import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { VergerDetail, extractErrorMessage, extractFieldErrors } from '../../core/models';
import { OcBranch } from '../../shared/art/oc-branch';
import { FRENCH_STATUS_LABELS, StatusBadgePipe } from '../../shared/pipes/status-badge.pipe';
import { UI_STYLES } from '../../shared/ui-styles';

@Component({
  selector: 'app-vergers',
  standalone: true,
  imports: [CommonModule, FormsModule, OcBranch, StatusBadgePipe],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <p class="note">{{ isFarmer ? 'Mes parcelles (RG-01)' : 'Les parcelles' }}</p>
          <h1>Vergers</h1>
          <p class="sub">Consultez les vergers et gérez vos parcelles d'oliviers.</p>
        </div>
        <button *ngIf="isFarmer" class="btn" type="button" (click)="openCreate()">Ajouter un verger</button>
      </header>

      <p *ngIf="error" class="banner error" role="alert">{{ error }}</p>
      <p *ngIf="success" class="banner ok" role="status">{{ success }}</p>

      <section class="card form-card" *ngIf="showForm">
        <oc-branch class="deco" aria-hidden="true" />
        <h2>{{ editingId ? 'Modifier le verger' : 'Nouveau verger' }}</h2>
        <form (ngSubmit)="save()" class="form" novalidate>
          <div class="form-grid">
            <label>
              Nom du verger
              <input name="nom" [(ngModel)]="form.nom" required />
              <span *ngIf="fieldErrors['nom']" class="field-error">{{ fieldErrors['nom'] }}</span>
            </label>
            <label>
              Zone
              <input name="zone" [(ngModel)]="form.zone" required />
              <span *ngIf="fieldErrors['zone']" class="field-error">{{ fieldErrors['zone'] }}</span>
            </label>
            <label>
              Variété
              <input name="variete" [(ngModel)]="form.variete" required />
              <span *ngIf="fieldErrors['variete']" class="field-error">{{ fieldErrors['variete'] }}</span>
            </label>
            <label>
              Latitude
              <input type="number" step="any" name="latitude" [(ngModel)]="form.latitude" required />
              <span *ngIf="fieldErrors['latitude']" class="field-error">{{ fieldErrors['latitude'] }}</span>
            </label>
            <label>
              Longitude
              <input type="number" step="any" name="longitude" [(ngModel)]="form.longitude" required />
              <span *ngIf="fieldErrors['longitude']" class="field-error">{{ fieldErrors['longitude'] }}</span>
            </label>
            <label>
              Rendement estimé (kg/ha)
              <input type="number" step="any" min="0" name="rendementKgHa" [(ngModel)]="form.rendementKgHa" />
            </label>
          </div>
          <div class="row">
            <button class="btn" type="submit" [disabled]="loading">{{ loading ? 'Enregistrement…' : 'Enregistrer' }}</button>
            <button class="btn outline" type="button" (click)="showForm = false">Annuler</button>
          </div>
        </form>
      </section>

      <section class="card">
        <h2>{{ vergers.length }} verger(s)</h2>
        <div class="cards-grid" *ngIf="vergers.length > 0">
          <article class="card inner-card" *ngFor="let v of vergers">
            <div class="row" style="justify-content: space-between;">
              <strong>{{ v.nom }}</strong>
              <span [class]="v.statutRecolte | statusBadge">{{ label(v.statutRecolte) }}</span>
            </div>
            <p class="sub">{{ v.zone }} · {{ v.variete }}</p>
            <p class="sub">GPS : {{ v.latitude | number:'1.4-4' }}, {{ v.longitude | number:'1.4-4' }}</p>
            <p *ngIf="v.rendementActuel" style="margin-top: 6px;">
              Rendement : <strong>{{ v.rendementActuel.kgHa }} kg/ha</strong>
              <span *ngIf="v.derniereMaturite"> · Maturité : {{ v.derniereMaturite.indice }}</span>
            </p>
            <div class="row" style="margin-top: 12px;" *ngIf="isFarmer && v.statutRecolte !== 'ARCHIVE'">
              <button class="btn sm" type="button" (click)="declareOn(v.id)">Déclarer / Maturité</button>
              <button class="btn sm outline" type="button" (click)="openEdit(v)">Modifier</button>
              <button class="btn sm danger" type="button" (click)="archive(v.id)">Archiver</button>
            </div>
          </article>
        </div>
        <p *ngIf="!loading && vergers.length === 0" class="empty">Aucun verger enregistré.</p>
      </section>
    </div>
  `,
  styles: [UI_STYLES, `
    .form-card { position: relative; overflow: hidden; }
    .deco { position: absolute; right: -24px; top: -16px; width: 140px; opacity: 0.22; pointer-events: none; }
    .form { display: flex; flex-direction: column; gap: 16px; }
    .form-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .cards-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
    .inner-card { padding: 16px; background: var(--paper); }
    @media (max-width: 820px) { .form-grid, .cards-grid { grid-template-columns: 1fr; } }
  `]
})
export class VergersComponent implements OnInit {
  vergers: VergerDetail[] = [];
  showForm = false;
  editingId: string | null = null;
  loading = false;
  error = '';
  success = '';
  fieldErrors: Record<string, string> = {};
  form = { nom: '', zone: 'Sfax Nord', variete: 'Chemlali', latitude: 34.7405, longitude: 10.7601, rendementKgHa: 800 };

  constructor(private api: ApiService, public auth: AuthService, private router: Router) {}

  get isFarmer(): boolean {
    return this.auth.hasAnyRole(['AGRICULTEUR']);
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    const obs = this.isFarmer ? this.api.getMyVergers() : this.api.getAllVergers();
    obs.subscribe({
      next: (data) => { this.loading = false; this.vergers = data; },
      error: (err) => { this.loading = false; this.error = extractErrorMessage(err); }
    });
  }

  openCreate(): void {
    this.editingId = null;
    this.fieldErrors = {};
    this.form = { nom: '', zone: 'Sfax Nord', variete: 'Chemlali', latitude: 34.7405, longitude: 10.7601, rendementKgHa: 800 };
    this.showForm = true;
  }

  openEdit(v: VergerDetail): void {
    this.editingId = v.id;
    this.fieldErrors = {};
    this.form = {
      nom: v.nom,
      zone: v.zone,
      variete: v.variete,
      latitude: v.latitude,
      longitude: v.longitude,
      rendementKgHa: v.rendementActuel?.kgHa ?? 0
    };
    this.showForm = true;
  }

  save(): void {
    this.error = '';
    this.success = '';
    this.fieldErrors = {};
    this.loading = true;
    const req = this.editingId
      ? this.api.updateVerger(this.editingId, this.form)
      : this.api.createVerger(this.form);
    req.subscribe({
      next: (v) => {
        this.loading = false;
        this.showForm = false;
        this.success = `Verger « ${v.nom} » enregistré.`;
        this.load();
      },
      error: (err) => {
        this.loading = false;
        this.error = extractErrorMessage(err);
        this.fieldErrors = extractFieldErrors(err);
      }
    });
  }

  archive(id: string): void {
    this.error = '';
    this.api.archiveVerger(id).subscribe({
      next: () => { this.success = 'Verger archivé.'; this.load(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  declareOn(vergerId: string): void {
    this.router.navigate(['/declarations'], { queryParams: { vergerId } });
  }

  label(s: string): string {
    return FRENCH_STATUS_LABELS[s] ?? s;
  }
}
