import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="promo" *ngIf="!auth.user()">
      <svg class="leafmark" viewBox="0 0 26 14" width="18" height="10" aria-hidden="true">
        <use href="#leaf" transform="translate(0 7)"/>
      </svg>
      <a routerLink="/auth/login">
        La campagne de récolte est ouverte : déclarez vos vergers
      </a>
      <svg class="leafmark" viewBox="0 0 26 14" width="18" height="10" aria-hidden="true">
        <use href="#leaf" transform="translate(0 7)"/>
      </svg>
    </div>

    <header class="navbar">
      <div class="navbar-container">
        <a routerLink="/map" class="brand" (click)="menuOpen = false">
          <svg class="logo" viewBox="0 0 40 34" width="38" height="32" aria-hidden="true" focusable="false">
            <path d="M5 24Q14.3 14 27.5 11" fill="none" stroke="#6b4a32" stroke-width="1.6" stroke-linecap="round"/>
            <use href="#leaf" transform="translate(14.5 16.2) rotate(7.2) scale(0.5)"/>
            <use href="#leafL" transform="translate(20.7 13.1) rotate(-61.4) scale(0.5)"/>
            <use href="#leafD" transform="translate(27.5 11) rotate(33.3) scale(0.6)"/>
            <use href="#leaf" transform="translate(27.5 11) rotate(-12.9) scale(0.6)"/>
            <use href="#oliveB" transform="translate(20 26) scale(1.1)"/>
            <use href="#olive" transform="translate(12 28) scale(0.9)"/>
          </svg>
          <span class="brand-text">OliveConnect</span>
        </a>

        <button
          class="burger"
          type="button"
          *ngIf="auth.user()"
          [attr.aria-expanded]="menuOpen"
          aria-controls="main-nav"
          aria-label="Menu"
          (click)="menuOpen = !menuOpen">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav id="main-nav" class="nav-links" [class.open]="menuOpen" *ngIf="auth.user()" aria-label="Navigation principale">
          <a routerLink="/map" routerLinkActive="active" (click)="menuOpen = false">La carte</a>
          <a *ngIf="auth.hasAnyRole(['AGRICULTEUR', 'RESPONSABLE_COLLECTE', 'ADMINISTRATEUR'])"
             routerLink="/declarations" routerLinkActive="active" (click)="menuOpen = false">Récoltes</a>
          <a *ngIf="auth.hasAnyRole(['RESPONSABLE_LOGISTIQUE', 'RESPONSABLE_COLLECTE', 'ADMINISTRATEUR'])"
             routerLink="/resources" routerLinkActive="active" (click)="menuOpen = false">Ressources</a>
          <a *ngIf="auth.hasAnyRole(['RESPONSABLE_COLLECTE', 'RESPONSABLE_PRESSOIR', 'ADMINISTRATEUR'])"
             routerLink="/dashboard" routerLinkActive="active" (click)="menuOpen = false">Analyses</a>
          <a *ngIf="auth.hasAnyRole(['AGRICULTEUR', 'RESPONSABLE_COLLECTE', 'ADMINISTRATEUR'])"
             routerLink="/vergers" routerLinkActive="active" (click)="menuOpen = false">Vergers</a>
          <a *ngIf="auth.hasAnyRole(['CHEF_EQUIPE', 'RESPONSABLE_COLLECTE', 'RESPONSABLE_PRESSOIR', 'ADMINISTRATEUR'])"
             routerLink="/tours" routerLinkActive="active" (click)="menuOpen = false">Tournées</a>
          <a routerLink="/notifications" routerLinkActive="active" (click)="menuOpen = false">Notifications</a>
          <a *ngIf="auth.hasAnyRole(['ADMINISTRATEUR'])"
             routerLink="/admin" routerLinkActive="active" (click)="menuOpen = false">Administration</a>
        </nav>

        <div class="navbar-actions">
          <ng-container *ngIf="auth.user() as u">
            <div class="user-profile">
              <span class="user-name">{{ u.nomComplet }}</span>
              <span class="user-role">{{ roleLabel() }}</span>
            </div>
            <button class="btn-logout" type="button" (click)="logout()">Déconnexion</button>
          </ng-container>
          <a *ngIf="!auth.user()" routerLink="/auth/login" class="btn-login">Connexion</a>
        </div>
      </div>
    </header>

    <main class="main-content">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    :host { display: block; }
    .promo {
      display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;
      background: var(--sage-soft); border-bottom: var(--line); padding: 8px 16px;
      font-family: var(--font-display); font-style: italic; font-size: clamp(0.88rem, 2.5vw, 1.05rem); text-align: center;
    }
    .promo a { text-decoration: none; color: var(--olive-deep); }
    .promo a:hover { text-decoration: underline; text-underline-offset: 4px; text-decoration-style: wavy; }
    .promo svg { flex: none; }

    .navbar {
      background: rgba(246, 239, 224, .96); backdrop-filter: blur(6px);
      border-bottom: var(--line); position: sticky; top: 0; z-index: 1000;
    }
    .navbar-container {
      max-width: 1560px; margin: 0 auto; padding: 0 clamp(16px, 2.4vw, 40px); height: 80px;
      display: flex; align-items: center; flex-wrap: nowrap; gap: clamp(12px, 1.6vw, 28px);
    }
    .brand { flex: none; display: flex; align-items: center; gap: 10px; text-decoration: none; }
    .brand-text { font-family: var(--font-display); font-size: 1.75rem; line-height: 1; white-space: nowrap; color: var(--olive-deep); }

    .nav-links {
      flex: 1 1 auto; min-width: 0; display: flex; align-items: center; justify-content: center;
      flex-wrap: nowrap; gap: 2px;
    }
    .nav-links a {
      flex: none; white-space: nowrap; color: var(--ink); text-decoration: none;
      font-family: var(--font-display); font-style: italic; font-size: 1.12rem; line-height: 1.2;
      padding: 8px 12px; position: relative; transition: color .2s;
    }
    .nav-links a:hover { color: var(--olive); }
    .nav-links a.active { color: var(--olive-deep); }
    .nav-links a.active::after {
      content: ''; position: absolute; left: 12px; right: 12px; bottom: 0; height: 8px;
      background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 8' preserveAspectRatio='none'%3E%3Cpath d='M1 5C8 1 14 7 22 4S36 2 44 5 54 3 59 4' fill='none' stroke='%235a6b3a' stroke-width='1.6' stroke-linecap='round'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
    }

    .navbar-actions { flex: none; display: flex; align-items: center; gap: 14px; margin-left: auto; }
    .user-profile { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.15; max-width: 260px; }
    .user-name, .user-role { max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-name { font-family: var(--font-display); font-size: 1.1rem; color: var(--olive-deep); }
    .user-role { font-family: var(--font-hand); font-size: 1rem; color: var(--muted); }

    .btn-logout, .btn-login {
      flex: none; white-space: nowrap; background: transparent; color: var(--olive-deep);
      border: 1.4px solid var(--olive-deep); padding: 7px 20px; border-radius: var(--hand-r);
      cursor: pointer; font-family: var(--font-display); font-style: italic; font-size: 1.05rem;
      text-decoration: none; transition: background-color .25s, color .25s, transform .25s;
    }
    .btn-logout:hover, .btn-login:hover { background: var(--olive); color: var(--paper-soft); transform: rotate(-1.5deg); }
    .main-content { width: 100%; margin: 0; padding: 0; }

    .burger {
      display: none; flex: none; width: 44px; height: 44px; border: 1.4px solid var(--olive-deep);
      border-radius: 50% 46% 52% 48%; background: transparent; cursor: pointer;
      flex-direction: column; justify-content: center; align-items: center; gap: 4px; margin-left: auto;
    }
    .burger span { width: 17px; height: 1.5px; background: var(--ink); border-radius: 2px; }

    @media (max-width: 1400px) { .user-profile { display: none; } }
    @media (max-width: 1160px) {
      .burger { display: flex; }
      .navbar-actions { margin-left: 0; }
      .nav-links {
        display: none; position: absolute; top: 100%; left: 0; right: 0;
        flex-direction: column; align-items: stretch; justify-content: flex-start; gap: 2px;
        background: var(--paper); border-bottom: var(--line);
        box-shadow: 0 18px 30px -22px rgba(58, 42, 28, .5);
        padding: 12px clamp(16px, 4vw, 40px) 20px; max-height: calc(100vh - 90px); overflow-y: auto;
      }
      .nav-links.open { display: flex; }
      .nav-links a { padding: 12px 6px; font-size: 1.4rem; border-bottom: 1px dashed rgba(107, 74, 50, .25); }
      .nav-links a:last-child { border-bottom: 0; }
      .nav-links a.active::after { left: 6px; right: auto; width: 80px; bottom: 2px; }
    }
    @media (max-width: 520px) {
      .navbar-container { height: 72px; gap: 10px; }
      .brand-text { font-size: 1.45rem; }
      .btn-logout, .btn-login { padding: 6px 14px; font-size: 1rem; }
    }
  `]
})
export class LayoutComponent {
  menuOpen = false;
  readonly roleLabel = computed(() => {
    const u = this.auth.user();
    return u ? (u.typeResponsable ?? u.role) : '';
  });

  constructor(public auth: AuthService, private router: Router) {}

  logout(): void {
    this.auth.logout();
    this.menuOpen = false;
    this.router.navigate(['/map']);
  }
}
