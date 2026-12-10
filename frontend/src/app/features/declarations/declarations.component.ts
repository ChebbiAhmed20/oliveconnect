import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Declaration, VergerDetail, extractErrorMessage, extractFieldErrors } from '../../core/models';
import { OcBranch } from '../../shared/art/oc-branch';
import { FRENCH_STATUS_LABELS, StatusBadgePipe } from '../../shared/pipes/status-badge.pipe';
import { UI_STYLES } from '../../shared/ui-styles';

@Component({
  selector: 'app-declarations',
  standalone: true,
  imports: [CommonModule, FormsModule, OcBranch, StatusBadgePipe],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <p class="note">{{ isFarmer ? 'Mes récoltes (F1)' : 'Suivi des collectes' }}</p>
          <h1>Déclarations</h1>
          <p class="sub">{{ isFarmer ? 'Déclarez vos récoltes et suivez chaque changement de statut.' : 'Validez ou refusez les demandes soumises.' }}</p>
        </div>
      </header>

      <p *ngIf="error" class="banner error" role="alert">{{ error }}</p>
      <p *ngIf="success" class="banner ok" role="status">{{ success }}</p>

      <div class="layout" [class.solo]="!isFarmer">
        <section class="card form-card" *ngIf="isFarmer">
          <oc-branch class="deco" aria-hidden="true" />
          <h2>{{ editingId ? 'Modifier la déclaration' : 'Déclarer une récolte' }}</h2>

          <form class="form" (ngSubmit)="submit()" novalidate>
            <label *ngIf="!editingId">
              Verger (pré-remplissage automatique)
              <select name="vergerId" [(ngModel)]="vergerId" (ngModelChange)="onOrchardChange($event)" required>
                <option value="" disabled>Choisir un verger</option>
                <option *ngFor="let v of myVergers" [value]="v.id">{{ v.nom }} ({{ v.zone }} · {{ v.variete }})</option>
              </select>
              <span *ngIf="fieldErrors['vergerId']" class="field-error">{{ fieldErrors['vergerId'] }}</span>
            </label>

            <p *ngIf="selectedOrchard && !editingId" class="prefill-hint">
              Pré-rempli : <b>{{ selectedOrchard.zone }}</b> · Variété <b>{{ selectedOrchard.variete }}</b>
            </p>

            <fieldset class="types">
              <legend>Type de déclaration</legend>
              <label class="type" [class.on]="typeDeclaration === 'PLANIFIEE'">
                <input type="radio" name="type" value="PLANIFIEE" [(ngModel)]="typeDeclaration" />
                <span><b>Planifiée</b><small>Collecte organisée à l'avance</small></span>
              </label>
              <label class="type urgent" [class.on]="typeDeclaration === 'URGENTE'">
                <input type="radio" name="type" value="URGENTE" [(ngModel)]="typeDeclaration" />
                <span><b>Urgente</b><small>Récolte prioritaire</small></span>
              </label>
            </fieldset>

            <label>
              Quantité estimée (kg)
              <input type="number" name="quantiteEstimee" min="1" [(ngModel)]="quantiteEstimee" required />
              <span *ngIf="fieldErrors['quantiteEstimee']" class="field-error">{{ fieldErrors['quantiteEstimee'] }}</span>
            </label>

            <label>
              Date souhaitée
              <input type="datetime-local" name="dateSouhaitee" [(ngModel)]="dateSouhaitee" />
            </label>

            <label *ngIf="!editingId">
              Signalement de maturité (OPTIMALE / DEPASSEE → passe en Urgente)
              <select name="signalementMaturite" [(ngModel)]="signalementMaturite" (ngModelChange)="onMaturityChange($event)">
                <option value="">Aucun signalement</option>
                <option value="EN_COURS">En cours de maturation</option>
                <option value="OPTIMALE">Optimale (oriente en Urgente)</option>
                <option value="DEPASSEE">Dépassée (oriente en Urgente)</option>
              </select>
            </label>

            <div class="row">
              <button class="btn" type="submit" [disabled]="loading">{{ loading ? 'Envoi…' : (editingId ? 'Mettre à jour' : 'Soumettre') }}</button>
              <button *ngIf="editingId" class="btn outline" type="button" (click)="resetForm()">Annuler édition</button>
            </div>
          </form>
        </section>

        <section class="card">
          <h2>{{ declarations.length }} déclaration(s)</h2>
          <div class="decl-list" *ngIf="declarations.length > 0">
            <article class="card decl-item" *ngFor="let d of declarations">
              <div class="row" style="justify-content: space-between;">
                <div>
                  <strong>{{ d.verger.nom }}</strong>
                  <span *ngIf="d.verger.zone" class="sub"> · {{ d.verger.zone }}</span>
                  <p style="margin: 2px 0;">Quantité : <strong>{{ d.quantiteEstimee }} kg</strong></p>
                </div>
                <div class="row">
                  <span [class]="d.type | statusBadge">{{ label(d.type) }}</span>
                  <span [class]="d.statutActuel | statusBadge">{{ label(d.statutActuel) }}</span>
                </div>
              </div>

              <!-- Historique des statuts RG-03 -->
              <ul class="history" *ngIf="d.historiqueStatuts.length > 0">
                <li *ngFor="let h of d.historiqueStatuts">
                  <span>{{ label(h.statut) }}</span>
                  <small>{{ h.date | date:'dd/MM HH:mm' }}</small>
                </li>
              </ul>

              <div class="row" style="margin-top: 10px;">
                <button *ngIf="isFarmer && (d.statutActuel === 'SOUMISE' || d.statutActuel === 'VALIDEE' || d.statutActuel === 'PLANIFIEE')"
                        class="btn sm outline" type="button" (click)="startEdit(d)">Modifier</button>
                <button *ngIf="isFarmer && d.statutActuel !== 'ANNULEE' && d.statutActuel !== 'TERMINEE' && d.statutActuel !== 'REFUSEE'"
                        class="btn sm danger" type="button" (click)="cancel(d.id)">Annuler</button>
                <button *ngIf="isCollector && d.statutActuel === 'SOUMISE'"
                        class="btn sm" type="button" (click)="validate(d.id)">Valider</button>
                <button *ngIf="isCollector && d.statutActuel === 'SOUMISE'"
                        class="btn sm danger" type="button" (click)="refuse(d.id)">Refuser</button>
              </div>
            </article>
          </div>
          <p *ngIf="declarations.length === 0" class="empty">Aucune déclaration enregistrée.</p>
        </section>
      </div>
    </div>
  `,
  styles: [UI_STYLES, `
    .layout { display: grid; grid-template-columns: 0.95fr 1.25fr; gap: 20px; align-items: start; }
    .layout.solo { grid-template-columns: 1fr; }
    .form-card { position: relative; overflow: hidden; }
    .deco { position: absolute; right: -24px; top: -16px; width: 130px; opacity: 0.22; pointer-events: none; }
    .form { display: flex; flex-direction: column; gap: 14px; }
    .prefill-hint { background: var(--sage-soft); padding: 8px 12px; border-radius: 12px; font-size: 0.92rem; color: var(--olive-deep); }
    fieldset.types { border: 1.2px dashed rgba(107, 74, 50, .4); border-radius: 16px; padding: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    legend { font-family: var(--font-display); font-style: italic; padding: 0 6px; color: var(--ink-soft); }
    label.type { flex-direction: row; align-items: center; gap: 10px; padding: 10px; border: 1.3px solid var(--border); border-radius: 14px; cursor: pointer; font-style: normal; }
    label.type.on { background: var(--sage-soft); border-color: var(--olive); }
    label.type.urgent.on { background: #fef3c7; border-color: #b45f0a; }
    label.type input { width: 18px; min-height: 18px; height: 18px; }
    label.type span { display: flex; flex-direction: column; font-size: 0.95rem; }
    label.type small { color: var(--muted); font-size: 0.82rem; }
    .decl-list { display: flex; flex-direction: column; gap: 12px; }
    .decl-item { padding: 16px; background: var(--paper); }
    .history { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
    .history li { background: var(--paper-deep); padding: 3px 10px; border-radius: 999px; font-size: 0.8rem; display: flex; gap: 6px; align-items: center; }
    @media (max-width: 900px) { .layout, fieldset.types { grid-template-columns: 1fr; } }
  `]
})
export class DeclarationsComponent implements OnInit {
  myVergers: VergerDetail[] = [];
  selectedOrchard: VergerDetail | null = null;
  declarations: Declaration[] = [];
  editingId: string | null = null;
  vergerId = '';
  typeDeclaration: 'PLANIFIEE' | 'URGENTE' = 'PLANIFIEE';
  quantiteEstimee = 500;
  dateSouhaitee = '';
  signalementMaturite = '';
  loading = false;
  error = '';
  success = '';
  fieldErrors: Record<string, string> = {};

  constructor(private api: ApiService, public auth: AuthService, private route: ActivatedRoute) {}

  get isFarmer(): boolean { return this.auth.hasAnyRole(['AGRICULTEUR']); }
  get isCollector(): boolean { return this.auth.hasAnyRole(['RESPONSABLE_COLLECTE']); }

  ngOnInit(): void {
    const qVerger = this.route.snapshot.queryParamMap.get('vergerId');
    if (qVerger) this.vergerId = qVerger;
    this.load();
  }

  load(): void {
    if (this.isFarmer) {
      this.api.getMyVergers().subscribe({
        next: (v) => {
          this.myVergers = v.filter((x) => x.statutRecolte !== 'ARCHIVE');
          if (this.vergerId) this.onOrchardChange(this.vergerId);
        },
        error: (err) => (this.error = extractErrorMessage(err))
      });
    }
    this.api.getDeclarations().subscribe({
      next: (d) => (this.declarations = d),
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  onOrchardChange(id: string): void {
    this.selectedOrchard = this.myVergers.find((v) => v.id === id) ?? null;
  }

  onMaturityChange(val: string): void {
    if (val === 'OPTIMALE' || val === 'DEPASSEE') this.typeDeclaration = 'URGENTE';
  }

  startEdit(d: Declaration): void {
    this.editingId = d.id;
    this.typeDeclaration = d.type;
    this.quantiteEstimee = d.quantiteEstimee;
    this.dateSouhaitee = d.dateSouhaitee ? d.dateSouhaitee.slice(0, 16) : '';
  }

  resetForm(): void {
    this.editingId = null;
    this.quantiteEstimee = 500;
    this.dateSouhaitee = '';
    this.signalementMaturite = '';
  }

  submit(): void {
    this.error = '';
    this.success = '';
    this.fieldErrors = {};
    this.loading = true;
    const isoDate = this.dateSouhaitee ? new Date(this.dateSouhaitee).toISOString() : null;

    const req = this.editingId
      ? this.api.updateDeclaration(this.editingId, {
          type: this.typeDeclaration,
          quantiteEstimee: this.quantiteEstimee,
          dateSouhaitee: isoDate
        })
      : this.api.createDeclaration({
          vergerId: this.vergerId,
          type: this.typeDeclaration,
          quantiteEstimee: this.quantiteEstimee,
          dateSouhaitee: isoDate,
          signalementMaturite: this.signalementMaturite || null
        });

    req.subscribe({
      next: (d) => {
        this.loading = false;
        this.success = `Déclaration ${d.id} enregistrée (${this.label(d.type)}).`;
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.loading = false;
        this.error = extractErrorMessage(err);
        this.fieldErrors = extractFieldErrors(err);
      }
    });
  }

  cancel(id: string): void {
    this.error = '';
    this.api.cancelDeclaration(id).subscribe({
      next: () => { this.success = `Déclaration ${id} annulée.`; this.load(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  validate(id: string): void {
    this.error = '';
    this.api.validateDeclaration(id).subscribe({
      next: () => { this.success = `Déclaration ${id} validée.`; this.load(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  refuse(id: string): void {
    this.error = '';
    this.api.refuseDeclaration(id).subscribe({
      next: () => { this.success = `Déclaration ${id} refusée.`; this.load(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  label(s: string): string {
    return FRENCH_STATUS_LABELS[s] ?? s;
  }
}
