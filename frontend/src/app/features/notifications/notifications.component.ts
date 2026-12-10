import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { NotificationItem, extractErrorMessage } from '../../core/models';
import { FRENCH_STATUS_LABELS, StatusBadgePipe } from '../../shared/pipes/status-badge.pipe';
import { UI_STYLES } from '../../shared/ui-styles';

type NotifFilter = 'TOUTES' | 'NON_LUES' | 'LUES';

const TYPE_LABELS: Record<string, string> = {
  DECLARATION_SOUMISE: 'Déclaration soumise',
  DECLARATION_VALIDEE: 'Déclaration validée',
  DECLARATION_REFUSEE: 'Déclaration refusée',
  TOURNEE_PLANIFIEE: 'Tournée planifiée',
  TOURNEE_ANNULEE: 'Tournée annulée',
  TOURNEE_TERMINEE: 'Tournée terminée'
};

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, StatusBadgePipe],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <p class="note">Votre activité</p>
          <h1>Notifications</h1>
          <p class="sub">Consultez les alertes et mises à jour de la coopérative.</p>
        </div>
        <div class="row">
          <button class="btn sm outline" type="button" (click)="load()" [disabled]="loading">Actualiser</button>
          <button class="btn sm" type="button" (click)="markAllRead()" [disabled]="unreadCount === 0 || loading">
            Tout marquer comme lu
          </button>
          <button *ngIf="auth.hasAnyRole(['ADMINISTRATEUR', 'RESPONSABLE'])"
                  class="btn sm outline" type="button" (click)="replay()">
            Rejouer les échecs
          </button>
        </div>
      </header>

      <p *ngIf="error" class="banner error" role="alert">{{ error }}</p>
      <p *ngIf="success" class="banner ok" role="status">{{ success }}</p>

      <div class="stats">
        <div class="stat sage"><span class="stat-v">{{ notifications.length }}</span><span class="stat-k">au total</span></div>
        <div class="stat sand"><span class="stat-v">{{ unreadCount }}</span><span class="stat-k">non lues</span></div>
        <div class="stat paper"><span class="stat-v">{{ notifications.length - unreadCount }}</span><span class="stat-k">lues</span></div>
      </div>

      <section class="card">
        <div class="chips" role="group" aria-label="Filtrer les notifications">
          <button type="button" class="chip" [class.on]="filter === 'TOUTES'" (click)="filter = 'TOUTES'">Toutes</button>
          <button type="button" class="chip" [class.on]="filter === 'NON_LUES'" (click)="filter = 'NON_LUES'">Non lues</button>
          <button type="button" class="chip" [class.on]="filter === 'LUES'" (click)="filter = 'LUES'">Lues</button>
        </div>

        <div class="notif-list" *ngIf="filtered.length > 0">
          <article class="notif-item" [class.unread]="!n.lue" *ngFor="let n of filtered">
            <div>
              <div class="row">
                <strong>{{ typeLabel(n.type) }}</strong>
                <span [class]="n.statutEnvoi | statusBadge">{{ label(n.statutEnvoi) }}</span>
                <span *ngIf="!n.lue" class="badge green">Nouveau</span>
              </div>
              <p style="margin: 4px 0;">{{ n.message }}</p>
              <small class="sub">{{ n.dateCreation | date:'dd/MM/yyyy HH:mm' }}</small>
            </div>
            <button *ngIf="!n.lue" class="btn sm outline" type="button" (click)="markRead(n.id)">Marquer lu</button>
          </article>
        </div>
        <p *ngIf="filtered.length === 0" class="empty">Aucune notification dans cette catégorie.</p>
      </section>
    </div>
  `,
  styles: [UI_STYLES, `
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .stat { padding: 16px 20px; border-radius: var(--hand-r2); border: 1.3px solid rgba(107, 74, 50, .4); display: flex; flex-direction: column; }
    .stat.sage { background: var(--sage-soft); }
    .stat.sand { background: var(--sand); }
    .stat.paper { background: var(--paper-soft); }
    .stat-v { font-family: var(--font-display); font-size: 2rem; color: var(--olive-deep); line-height: 1.1; }
    .stat-k { font-family: var(--font-hand); font-size: 1.2rem; color: var(--muted); }
    .chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .chip { min-height: 38px; padding: 0 16px; border-radius: 999px; border: 1.3px solid var(--brown); background: transparent; cursor: pointer; font-family: var(--font-display); font-style: italic; font-size: 1.05rem; color: var(--ink); }
    .chip.on { background: var(--olive); color: var(--paper-soft); border-color: var(--olive-deep); }
    .notif-list { display: flex; flex-direction: column; gap: 10px; }
    .notif-item { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px; border: 1.2px dashed rgba(107, 74, 50, .35); border-radius: 16px; flex-wrap: wrap; }
    .notif-item.unread { background: var(--sage-soft); border-style: solid; border-color: var(--olive); }
    @media (max-width: 720px) { .stats { grid-template-columns: 1fr; } }
  `]
})
export class NotificationsComponent implements OnInit {
  notifications: NotificationItem[] = [];
  filter: NotifFilter = 'TOUTES';
  loading = false;
  error = '';
  success = '';

  constructor(private api: ApiService, public auth: AuthService) {}

  get unreadCount(): number { return this.notifications.filter((n) => !n.lue).length; }
  get filtered(): NotificationItem[] {
    if (this.filter === 'NON_LUES') return this.notifications.filter((n) => !n.lue);
    if (this.filter === 'LUES') return this.notifications.filter((n) => n.lue);
    return this.notifications;
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.getNotifications().subscribe({
      next: (n) => { this.loading = false; this.notifications = n; },
      error: (err) => { this.loading = false; this.error = extractErrorMessage(err); }
    });
  }

  markRead(id: string): void {
    this.api.markNotificationRead(id).subscribe({
      next: () => this.load(),
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  markAllRead(): void {
    const unread = this.notifications.filter((n) => !n.lue);
    for (const n of unread) {
      this.api.markNotificationRead(n.id).subscribe({ next: () => (n.lue = true) });
    }
  }

  replay(): void {
    this.error = '';
    this.api.replayFailedNotifications().subscribe({
      next: (res) => { this.success = `${res.replayed} notification(s) rejouée(s).`; this.load(); },
      error: (err) => (this.error = extractErrorMessage(err))
    });
  }

  typeLabel(t: string): string { return TYPE_LABELS[t] ?? t; }
  label(s: string): string { return FRENCH_STATUS_LABELS[s] ?? s; }
}
