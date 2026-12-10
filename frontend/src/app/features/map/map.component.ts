import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { PublicVerger, VergerDetail, extractErrorMessage } from '../../core/models';
import { OcTree } from '../../shared/art/oc-tree';
import { FRENCH_STATUS_LABELS, StatusBadgePipe } from '../../shared/pipes/status-badge.pipe';
import { UI_STYLES } from '../../shared/ui-styles';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, OcTree, StatusBadgePipe],
  template: `
    <!-- Hero public pour les visiteurs -->
    <section class="hero" *ngIf="!auth.user()">
      <div class="shell hero-grid">
        <div class="hero-copy">
          <p class="note">Coopérative de Sfax</p>
          <h1>Suivez votre récolte <em>de l'arbre au pressoir.</em></h1>
          <p class="lede">
            OliveConnect connecte les agriculteurs de Sfax à la coopérative. Planifiez vos collectes,
            suivez la maturité et optimisez vos rendements.
          </p>
          <div class="row" style="margin-top: 8px;">
            <a routerLink="/auth/login" class="btn">Rejoindre la coopérative</a>
          </div>
        </div>
        <div class="hero-art">
          <oc-tree />
        </div>
      </div>

      <div class="shell gestes">
        <h2 class="gestes-title">Trois gestes, <em>une récolte.</em></h2>
        <div class="steps">
          <article class="step-card">
            <span class="note">1 · Déclarer</span>
            <h3>Signalez la maturité</h3>
            <p>Sélectionnez votre verger : la zone, la variété et la priorité urgente sont pré-remplies.</p>
          </article>
          <article class="step-card">
            <span class="note">2 · Collecter</span>
            <h3>Tournées coordonnées</h3>
            <p>Bennes et tracteurs sont vérifiés sans conflit et réservés en une seule transaction.</p>
          </article>
          <article class="step-card">
            <span class="note">3 · Presser</span>
            <h3>Pesée et qualité</h3>
            <p>Suivez l'historique de chaque parcelle et les indicateurs de rendement de la coopérative.</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Carte interactive F4 -->
    <section class="page" id="carte">
      <header class="page-head">
        <div>
          <p class="note">F4 · Carte publique (RG-06)</p>
          <h1>Carte des <em>vergers</em></h1>
          <p class="sub">Filtrez par zone, variété ou statut de récolte. Les données personnelles sont masquées aux visiteurs.</p>
        </div>
      </header>

      <section class="card">
        <div class="filters-grid">
          <label>
            Zone
            <input [(ngModel)]="zone" placeholder="ex. Sfax Nord" (ngModelChange)="load()" />
          </label>
          <label>
            Variété
            <input [(ngModel)]="variete" placeholder="ex. Chemlali" (ngModelChange)="load()" />
          </label>
          <label>
            Statut de récolte
            <select [(ngModel)]="statutRecolte" (ngModelChange)="load()">
              <option value="">Tous actifs</option>
              <option value="EN_PRODUCTION">En production</option>
              <option value="PRET_A_RECOLTER">Prêt à récolter</option>
              <option value="RECOLTE_EN_COURS">Récolte en cours</option>
              <option value="RECOLTE_TERMINEE">Récolte terminée</option>
            </select>
          </label>
        </div>
        <p *ngIf="error" class="banner error" style="margin-top: 12px;" role="alert">{{ error }}</p>
      </section>

      <div class="map-layout">
        <div class="card map-box">
          <div #mapEl class="leaflet-host" aria-label="Carte des vergers de Sfax"></div>
        </div>

        <div class="orchards-list">
          <article class="card orchard-item" *ngFor="let v of vergers">
            <div class="row" style="justify-content: space-between;">
              <h3>{{ v.nom }}</h3>
              <span [class]="v.statutRecolte | statusBadge">{{ label(v.statutRecolte) }}</span>
            </div>
            <p class="sub">{{ v.zone }} · {{ v.variete }}</p>
            <p class="coords">GPS : {{ v.latitude | number:'1.4-4' }}, {{ v.longitude | number:'1.4-4' }}</p>
            <p *ngIf="v.rendementKgHa" style="margin-top: 4px;">
              Rendement : <strong>{{ v.rendementKgHa }} kg/ha</strong>
              <span *ngIf="v.indiceMaturite"> · Maturité : {{ v.indiceMaturite }}</span>
            </p>
            <button *ngIf="auth.user()" class="btn sm outline" style="margin-top: 10px;" (click)="openDetail(v.id)">
              Consulter la fiche verger
            </button>
          </article>
          <p *ngIf="!loading && vergers.length === 0" class="empty">Aucun verger ne correspond à ces critères.</p>
        </div>
      </div>

      <!-- Fiche verger authentifiée -->
      <section class="card sheet" *ngIf="selected">
        <div class="row" style="justify-content: space-between;">
          <div>
            <p class="note">Fiche détaillée</p>
            <h2>{{ selected.nom }}</h2>
          </div>
          <button class="btn sm outline" (click)="selected = null">Fermer</button>
        </div>
        <p class="sub">Zone : {{ selected.zone }} · Variété : {{ selected.variete }} · Adhérent : {{ selected.agriculteurId }}</p>
        <div class="row" style="margin-top: 12px;">
          <span [class]="selected.statutRecolte | statusBadge">{{ label(selected.statutRecolte) }}</span>
          <span *ngIf="selected.rendementActuel">Rendement : <strong>{{ selected.rendementActuel.kgHa }} kg/ha</strong> ({{ selected.rendementActuel.qualite || 'N/A' }})</span>
          <span *ngIf="selected.derniereMaturite">Maturité : <strong>{{ selected.derniereMaturite.indice }}</strong></span>
        </div>
        <h3 style="margin-top: 16px;">Historique des collectes</h3>
        <div class="table-wrap" *ngIf="selected.historique.length > 0">
          <table>
            <thead><tr><th>Date</th><th>Quantité (kg)</th><th>Qualité</th></tr></thead>
            <tbody>
              <tr *ngFor="let h of selected.historique">
                <td>{{ h.date | date:'dd/MM/yyyy' }}</td>
                <td>{{ h.quantite }}</td>
                <td>{{ h.qualite || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p *ngIf="selected.historique.length === 0" class="empty">Aucune collecte enregistrée.</p>
      </section>
    </section>
  `,
  styles: [UI_STYLES, `
    .hero { background: linear-gradient(180deg, var(--sage-soft) 0%, var(--paper) 100%); border-bottom: var(--line); padding: clamp(28px, 5vw, 60px) 0 40px; }
    .hero-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: 28px; align-items: center; }
    .hero-copy { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
    .hero-art { max-width: 380px; margin-inline: auto; width: 100%; min-width: 0; }
    .gestes { margin-top: 32px; }
    .gestes-title { font-size: clamp(1.8rem, 3.2vw, 2.5rem); margin-bottom: 18px; text-align: center; }
    .steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
    .step-card { background: var(--paper-soft); border: 1.3px solid rgba(107, 74, 50, .4); border-radius: var(--hand-r2); padding: 18px; }
    .step-card h3 { margin: 6px 0; }
    .step-card p { color: var(--muted); font-size: 0.96rem; }

    .filters-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .map-layout { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr); gap: 20px; align-items: start; }
    .map-box { padding: 10px; }
    .leaflet-host { height: 440px; width: 100%; border-radius: 18px; }
    .orchards-list { display: flex; flex-direction: column; gap: 14px; max-height: 464px; overflow-y: auto; }
    .orchard-item { padding: 16px 18px; }
    .coords { font-size: 0.9rem; color: var(--muted); margin-top: 4px; }
    .sheet { border-color: var(--olive); }

    @media (max-width: 900px) {
      .hero-grid, .steps, .filters-grid, .map-layout { grid-template-columns: minmax(0, 1fr); }
      .leaflet-host { height: 320px; }
    }
    @media (max-width: 520px) {
      .hero h1 { font-size: 2.1rem; }
      .hero .lede { font-size: 0.98rem; }
    }
  `]
})
export class MapComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('mapEl') mapEl?: ElementRef<HTMLDivElement>;
  private map?: L.Map;
  private markersLayer?: L.LayerGroup;

  vergers: PublicVerger[] = [];
  selected: VergerDetail | null = null;
  zone = '';
  variete = '';
  statutRecolte = '';
  loading = false;
  error = '';

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit(): void {
    this.load();
  }

  ngAfterViewInit(): void {
    if (!this.mapEl) return;
    this.map = L.map(this.mapEl.nativeElement, { center: [34.7405, 10.7601], zoom: 12 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);
    this.markersLayer = L.layerGroup().addTo(this.map);
    this.renderMarkers();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.getPublicMap({
      zone: this.zone || undefined,
      variete: this.variete || undefined,
      statutRecolte: this.statutRecolte || undefined
    }).subscribe({
      next: (data) => {
        this.loading = false;
        this.vergers = data;
        this.renderMarkers();
      },
      error: (err) => {
        this.loading = false;
        this.error = extractErrorMessage(err);
      }
    });
  }

  openDetail(id: string): void {
    this.api.getVergerDetail(id).subscribe({
      next: (d) => (this.selected = d),
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  label(status: string): string {
    return FRENCH_STATUS_LABELS[status] ?? status;
  }

  private renderMarkers(): void {
    if (!this.map || !this.markersLayer) return;
    this.markersLayer.clearLayers();
    const pinIcon = L.divIcon({
      className: 'olive-pin',
      html: `<svg width="28" height="36" viewBox="0 0 28 36"><path d="M14 2C7.4 2 2 7.4 2 14c0 9 12 20 12 20s12-11 12-20c0-6.6-5.4-12-12-12z" fill="#5a6b3a" stroke="#3a2a1c" stroke-width="1.5"/><circle cx="14" cy="13" r="4.5" fill="#f6efe0"/></svg>`,
      iconSize: [28, 36],
      iconAnchor: [14, 34]
    });

    for (const v of this.vergers) {
      if (v.latitude == null || v.longitude == null) continue;
      L.marker([v.latitude, v.longitude], { icon: pinIcon })
        .bindPopup(`<b>${v.nom}</b><br/>${v.zone} · ${v.variete}<br/>${this.label(v.statutRecolte)}`)
        .addTo(this.markersLayer);
    }
  }
}
