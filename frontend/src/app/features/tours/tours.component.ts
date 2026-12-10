import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Declaration, Ressource, Tournee, extractErrorMessage, extractFieldErrors } from '../../core/models';
import { OcBranch } from '../../shared/art/oc-branch';
import { FRENCH_STATUS_LABELS, StatusBadgePipe } from '../../shared/pipes/status-badge.pipe';
import { UI_STYLES } from '../../shared/ui-styles';

@Component({
  selector: 'app-tours',
  standalone: true,
  imports: [CommonModule, FormsModule, OcBranch, StatusBadgePipe],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <p class="note">{{ isChef ? 'Sur le terrain' : (isPress ? 'Pressoir' : 'Planification (F3)') }}</p>
          <h1>Tournées &amp; Pressoir</h1>
          <p class="sub">Planifiez en une transaction (RG-04, RG-05), suivez l'avancement terrain et enregistrez les pesées.</p>
        </div>
      </header>

      <p *ngIf="error" class="banner error" role="alert">{{ error }}</p>
      <p *ngIf="success" class="banner ok" role="status">{{ success }}</p>

      <!-- Planification (RESPONSABLE_COLLECTE) -->
      <section class="card form-card" *ngIf="isCollector">
        <oc-branch class="deco" aria-hidden="true" />
        <h2>Planifier une tournée</h2>
        <form (ngSubmit)="plan()" class="form" novalidate>
          <div class="form-grid">
            <label>
              Déclaration validée
              <select [(ngModel)]="declarationId" name="declarationId" required>
                <option value="" disabled>Choisir une déclaration</option>
                <option *ngFor="let d of validatedDecls" [value]="d.id">
                  {{ d.id }} — {{ d.verger.nom }} ({{ d.quantiteEstimee }} kg · {{ label(d.type) }})
                </option>
              </select>
              <span *ngIf="fieldErrors['declarationId']" class="field-error">{{ fieldErrors['declarationId'] }}</span>
            </label>
            <label>
              Date et heure de début
              <input type="datetime-local" [(ngModel)]="dateDebut" name="dateDebut" (ngModelChange)="refreshAvailable()" required />
            </label>
            <label>
              Chef d'équipe (ID optionnel)
              <input [(ngModel)]="chefEquipeId" name="chefEquipeId" placeholder="ex. USR_CE_01" />
            </label>
          </div>

          <p class="cap-hint" *ngIf="selectedDeclaration">
            Capacité bennes sélectionnée : <strong>{{ selectedBenneCapacity }} kg</strong> /
            Quantité estimée : <strong>{{ selectedDeclaration.quantiteEstimee }} kg</strong>
            <span *ngIf="selectedBenneCapacity < selectedDeclaration.quantiteEstimee" style="color: #8e2f20;"> (RG-05 insuffisant)</span>
          </p>

          <fieldset class="checks">
            <legend>Ressources disponibles (RG-04)</legend>
            <label *ngFor="let r of availableResources" class="check" [class.on]="selectedResources.has(r.id)">
              <input type="checkbox" [checked]="selectedResources.has(r.id)" (change)="toggleResource(r.id)" />
              <span><b>{{ r.nom }}</b><small>{{ r.type }}<ng-container *ngIf="r.capacite"> · {{ r.capacite }} kg</ng-container></small></span>
            </label>
            <p *ngIf="availableResources.length === 0" class="sub">Aucune ressource disponible.</p>
          </fieldset>

          <div><button class="btn" type="submit" [disabled]="loading">{{ loading ? 'Planification…' : 'Planifier la tournée' }}</button></div>
        </form>
      </section>

      <!-- Liste des tournées -->
      <section class="card">
        <h2>{{ tours.length }} tournée(s)</h2>
        <div class="cards-stack" *ngIf="tours.length > 0">
          <article class="card inner-card" *ngFor="let t of tours">
            <div class="row" style="justify-content: space-between;">
              <div>
                <strong>{{ t.id }}</strong> — {{ t.vergerConcerne?.nom || 'Verger' }}
                <p class="sub">Début : {{ t.dateDebut | date:'dd/MM/yyyy HH:mm' }} · {{ t.ressources.length }} ressource(s)</p>
              </div>
              <span [class]="t.statut | statusBadge">{{ label(t.statut) }}</span>
            </div>
            <div class="row" style="margin-top: 10px;">
              <button *ngIf="isChef && t.statut === 'PLANIFIEE'" class="btn sm" type="button" (click)="start(t.id)">Démarrer</button>
              <button *ngIf="isChef && t.statut === 'EN_COURS'" class="btn sm" type="button" (click)="complete(t.id)">Terminer</button>
              <button *ngIf="isCollector && t.statut === 'PLANIFIEE'" class="btn sm danger" type="button" (click)="cancel(t.id)">Annuler</button>
            </div>
          </article>
        </div>
        <p *ngIf="tours.length === 0" class="empty">Aucune tournée enregistrée.</p>
      </section>

      <!-- Réception au pressoir (RESPONSABLE_PRESSOIR) -->
      <section class="card form-card" *ngIf="isPress || receptions.length > 0">
        <h2>Réceptions au pressoir</h2>
        <form *ngIf="isPress" (ngSubmit)="submitPress()" class="form" style="margin-bottom: 18px;" novalidate>
          <div class="form-grid">
            <label>
              Tournée
              <select [(ngModel)]="pressTourId" name="pressTourId" required>
                <option value="" disabled>Choisir une tournée</option>
                <option *ngFor="let t of tours" [value]="t.id">{{ t.id }} — {{ t.vergerConcerne?.nom }} ({{ label(t.statut) }})</option>
              </select>
            </label>
            <label>
              Poids total (kg)
              <input type="number" min="1" [(ngModel)]="pressWeight" name="pressWeight" required />
            </label>
            <label>
              Qualité
              <select [(ngModel)]="pressQuality" name="pressQuality" required>
                <option value="EXTRA_VIRGIN">Extra Vierge</option>
                <option value="VIRGIN">Vierge</option>
                <option value="LAMPANTE">Lampante</option>
              </select>
            </label>
          </div>
          <div><button class="btn" type="submit">Enregistrer la pesée</button></div>
        </form>

        <div class="table-wrap" *ngIf="receptions.length > 0">
          <table>
            <thead><tr><th>ID</th><th>Tournée</th><th>Verger</th><th>Poids (kg)</th><th>Qualité</th><th>Date</th></tr></thead>
            <tbody>
              <tr *ngFor="let rec of receptions">
                <td>{{ rec.id }}</td>
                <td>{{ rec.tourneeId }}</td>
                <td>{{ rec.vergerNom }}</td>
                <td><strong>{{ rec.poidsTotalKg }}</strong></td>
                <td><span [class]="rec.qualite | statusBadge">{{ rec.qualite }}</span></td>
                <td>{{ rec.dateReception | date:'dd/MM/yyyy HH:mm' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: [UI_STYLES, `
    .form-card { position: relative; overflow: hidden; }
    .deco { position: absolute; right: -24px; top: -16px; width: 130px; opacity: 0.22; pointer-events: none; }
    .form { display: flex; flex-direction: column; gap: 14px; }
    .form-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .cap-hint { background: var(--sage-soft); padding: 8px 12px; border-radius: 12px; font-size: 0.94rem; }
    fieldset.checks { border: 1.2px dashed rgba(107, 74, 50, .4); border-radius: 16px; padding: 12px; display: flex; flex-wrap: wrap; gap: 10px; }
    legend { font-family: var(--font-display); font-style: italic; padding: 0 6px; }
    label.check { flex-direction: row; align-items: center; gap: 8px; padding: 8px 12px; border: 1.2px solid var(--border); border-radius: 12px; cursor: pointer; font-style: normal; }
    label.check.on { background: var(--sage-soft); border-color: var(--olive); }
    label.check input { width: 18px; min-height: 18px; height: 18px; }
    label.check span { display: flex; flex-direction: column; font-size: 0.92rem; }
    label.check small { color: var(--muted); font-size: 0.8rem; }
    .cards-stack { display: flex; flex-direction: column; gap: 12px; }
    .inner-card { padding: 16px; background: var(--paper); }
    @media (max-width: 900px) { .form-grid { grid-template-columns: 1fr; } }
  `]
})
export class ToursComponent implements OnInit {
  tours: Tournee[] = [];
  validatedDecls: Declaration[] = [];
  availableResources: Ressource[] = [];
  receptions: Array<{ id: string; tourneeId: string; vergerNom: string; poidsTotalKg: number; qualite: string; dateReception: string }> = [];
  selectedResources = new Set<string>();

  declarationId = '';
  dateDebut = new Date().toISOString().slice(0, 16);
  chefEquipeId = '';
  pressTourId = '';
  pressWeight = 1000;
  pressQuality = 'EXTRA_VIRGIN';
  loading = false;
  error = '';
  success = '';
  fieldErrors: Record<string, string> = {};

  constructor(private api: ApiService, public auth: AuthService) {}

  get isCollector(): boolean { return this.auth.hasAnyRole(['RESPONSABLE_COLLECTE']); }
  get isChef(): boolean { return this.auth.hasAnyRole(['CHEF_EQUIPE']); }
  get isPress(): boolean { return this.auth.hasAnyRole(['RESPONSABLE_PRESSOIR']); }

  get selectedDeclaration(): Declaration | undefined {
    return this.validatedDecls.find((d) => d.id === this.declarationId);
  }

  get selectedBenneCapacity(): number {
    return this.availableResources
      .filter((r) => this.selectedResources.has(r.id) && r.type === 'BENNE')
      .reduce((sum, r) => sum + (r.capacite ?? 0), 0);
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getTours().subscribe({
      next: (t) => (this.tours = t),
      error: (err) => (this.error = extractErrorMessage(err))
    });
    if (this.isCollector) {
      this.api.getDeclarations('VALIDEE').subscribe({
        next: (d) => (this.validatedDecls = d),
        error: (err) => (this.error = extractErrorMessage(err))
      });
      this.refreshAvailable();
    }
    if (this.isPress || this.isCollector || this.auth.hasAnyRole(['ADMINISTRATEUR'])) {
      this.api.getPressReceptions().subscribe({
        next: (r) => (this.receptions = r),
        error: () => {}
      });
    }
  }

  refreshAvailable(): void {
    const startIso = this.dateDebut ? new Date(this.dateDebut).toISOString() : undefined;
    this.api.getAvailableResources(startIso).subscribe({
      next: (r) => (this.availableResources = r),
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  toggleResource(id: string): void {
    if (this.selectedResources.has(id)) this.selectedResources.delete(id);
    else this.selectedResources.add(id);
  }

  plan(): void {
    this.error = '';
    this.success = '';
    this.fieldErrors = {};
    this.loading = true;
    this.api.planTour({
      declarationId: this.declarationId,
      dateDebut: new Date(this.dateDebut).toISOString(),
      chefEquipeId: this.chefEquipeId || null,
      ressourceIds: Array.from(this.selectedResources)
    }).subscribe({
      next: (t) => {
        this.loading = false;
        this.success = `Tournée ${t.id} planifiée.`;
        this.selectedResources.clear();
        this.load();
      },
      error: (err) => {
        this.loading = false;
        this.error = extractErrorMessage(err);
        this.fieldErrors = extractFieldErrors(err);
      }
    });
  }

  start(id: string): void {
    this.api.startTour(id).subscribe({ next: () => { this.success = `Tournée ${id} démarrée.`; this.load(); }, error: (err) => (this.error = extractErrorMessage(err)) });
  }

  complete(id: string): void {
    this.api.completeTour(id).subscribe({ next: () => { this.success = `Tournée ${id} terminée.`; this.load(); }, error: (err) => (this.error = extractErrorMessage(err)) });
  }

  cancel(id: string): void {
    this.api.cancelTour(id).subscribe({ next: () => { this.success = `Tournée ${id} annulée.`; this.load(); }, error: (err) => (this.error = extractErrorMessage(err)) });
  }

  submitPress(): void {
    this.error = '';
    this.api.recordPressReception({
      tourneeId: this.pressTourId,
      poidsTotalKg: this.pressWeight,
      qualite: this.pressQuality
    }).subscribe({
      next: () => { this.success = 'Pesée enregistrée.'; this.load(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  label(s: string): string { return FRENCH_STATUS_LABELS[s] ?? s; }
}
