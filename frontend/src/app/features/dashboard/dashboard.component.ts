import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { KpiItem, extractErrorMessage } from '../../core/models';
import { ChartDatum, OcBars, OcDonut, OcGauge } from '../../shared/charts';
import { UI_STYLES } from '../../shared/ui-styles';

const TYPE_LABELS: Record<string, string> = {
  RENDEMENT: 'Rendement',
  DELAI_COLLECTE: 'Délai de collecte',
  TAUX_REMPLISSAGE: 'Taux de remplissage'
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, OcBars, OcDonut, OcGauge],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <p class="note">Analyses (F5, RG-07)</p>
          <h1>Indicateurs</h1>
          <p class="sub">KPI matérialisés en batch : rendement, délai de collecte et remplissage des bennes.</p>
        </div>
        <div class="row">
          <button *ngIf="auth.hasAnyRole(['ADMINISTRATEUR'])" class="btn sm" type="button" (click)="recompute()">
            Recalculer (Batch)
          </button>
          <button class="btn sm outline" type="button" (click)="downloadCsv()" [disabled]="kpis.length === 0">Exporter CSV</button>
          <button class="btn sm outline" type="button" (click)="downloadPdf()" [disabled]="kpis.length === 0">Exporter PDF</button>
        </div>
      </header>

      <p *ngIf="error" class="banner error" role="alert">{{ error }}</p>
      <p *ngIf="success" class="banner ok" role="status">{{ success }}</p>

      <section class="card">
        <div class="filters-grid">
          <label>
            Période (AAAA-MM)
            <input [(ngModel)]="periode" placeholder="ex. 2023-11" (ngModelChange)="load()" />
          </label>
          <label>
            Type d'indicateur
            <select [(ngModel)]="typeKPI" (ngModelChange)="load()">
              <option value="">Tous les types</option>
              <option value="RENDEMENT">Rendement</option>
              <option value="DELAI_COLLECTE">Délai de collecte</option>
              <option value="TAUX_REMPLISSAGE">Taux de remplissage</option>
            </select>
          </label>
          <label>
            Zone
            <input [(ngModel)]="zone" placeholder="Toutes les zones" (ngModelChange)="load()" />
          </label>
        </div>
      </section>

      <div class="charts-grid">
        <section class="card">
          <h2>Rendement par verger (kg/ha)</h2>
          <oc-bars [data]="yieldBars" unite="kg/ha" />
        </section>
        <section class="card">
          <h2>Taux de remplissage moyen</h2>
          <oc-gauge [value]="avgFill" [max]="100" [objectif]="85" unite="%" />
        </section>
        <section class="card">
          <h2>Répartition des indicateurs</h2>
          <oc-donut [data]="typeDonut" [centre]="'' + kpis.length" sousCentre="KPI" />
        </section>
      </div>

      <section class="card">
        <h2>Détail des indicateurs ({{ kpis.length }})</h2>
        <div class="table-wrap" *ngIf="kpis.length > 0">
          <table>
            <thead><tr><th>Période</th><th>Type</th><th>Verger</th><th>Zone</th><th>Valeur</th></tr></thead>
            <tbody>
              <tr *ngFor="let k of kpis">
                <td>{{ k.periode }}</td>
                <td><span class="badge green">{{ typeLabel(k.typeKPI) }}</span></td>
                <td>{{ k.verger?.nom || '—' }}</td>
                <td>{{ k.zone || '—' }}</td>
                <td><strong>{{ k.valeur }} {{ k.unite }}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p *ngIf="kpis.length === 0" class="empty">Aucun indicateur pour ces filtres.</p>
      </section>
    </div>
  `,
  styles: [UI_STYLES, `
    .filters-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .charts-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
    @media (max-width: 960px) { .filters-grid, .charts-grid { grid-template-columns: 1fr; } }
  `]
})
export class DashboardComponent implements OnInit {
  kpis: KpiItem[] = [];
  yieldBars: ChartDatum[] = [];
  typeDonut: ChartDatum[] = [];
  avgFill = 0;
  periode = '';
  typeKPI = '';
  zone = '';
  error = '';
  success = '';

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.error = '';
    this.api.getKpis({
      periode: this.periode || undefined,
      typeKPI: this.typeKPI || undefined,
      zone: this.zone || undefined
    }).subscribe({
      next: (k) => { this.kpis = k; this.computeCharts(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  recompute(): void {
    this.error = '';
    this.api.recomputeKpis(this.periode || undefined).subscribe({
      next: () => { this.success = 'Batch KPI recalculé.'; this.load(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  downloadCsv(): void {
    this.api.exportKpisCsv(this.periode || undefined).subscribe((blob) => this.saveBlob(blob, 'kpis.csv'));
  }

  downloadPdf(): void {
    this.api.exportKpisPdf(this.periode || undefined).subscribe((blob) => this.saveBlob(blob, 'kpis.pdf'));
  }

  typeLabel(t: string): string { return TYPE_LABELS[t] ?? t; }

  private computeCharts(): void {
    this.yieldBars = this.kpis
      .filter((k) => k.typeKPI === 'RENDEMENT')
      .map((k) => ({ label: k.verger?.nom ?? k.id, value: k.valeur }));

    const fills = this.kpis.filter((k) => k.typeKPI === 'TAUX_REMPLISSAGE').map((k) => k.valeur);
    this.avgFill = fills.length ? fills.reduce((a, b) => a + b, 0) / fills.length : 0;

    const counts: Record<string, number> = {};
    for (const k of this.kpis) {
      const lbl = this.typeLabel(k.typeKPI);
      counts[lbl] = (counts[lbl] ?? 0) + 1;
    }
    this.typeDonut = Object.entries(counts).map(([label, value]) => ({ label, value }));
  }

  private saveBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
