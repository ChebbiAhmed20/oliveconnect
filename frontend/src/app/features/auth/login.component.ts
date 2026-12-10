import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Role, TypeResponsable, extractErrorMessage, extractFieldErrors } from '../../core/models';
import { OcTree } from '../../shared/art/oc-tree';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, OcTree],
  template: `
    <div class="login-page">
      <aside class="side">
        <a routerLink="/map" class="back">← Retour à la carte des vergers</a>
        <div class="side__body">
          <p class="note">Coopérative de Sfax</p>
          <h2>De l'arbre <em>au pressoir.</em></h2>
          <p class="lede">Déclarez vos récoltes, suivez chaque étape et soyez prévenu à chaque décision.</p>
        </div>
        <oc-tree class="side__tree" />
      </aside>

      <main class="panel">
        <div class="login-card">
          <h1>OliveConnect</h1>
          <p class="welcome">{{ mode === 'login' ? 'Ravi de vous revoir.' : 'Rejoignez la coopérative.' }}</p>

          <div *ngIf="error" class="alert alert-error" role="alert">{{ error }}</div>
          <div *ngIf="success" class="alert alert-ok" role="status">{{ success }}</div>

          <div class="tabs" role="tablist">
            <button class="tab-btn" [class.active]="mode === 'login'" (click)="switchMode('login')"
                    role="tab" [attr.aria-selected]="mode === 'login'" type="button">Connexion</button>
            <button class="tab-btn" [class.active]="mode === 'register'" (click)="switchMode('register')"
                    role="tab" [attr.aria-selected]="mode === 'register'" type="button">Inscription</button>
          </div>

          <form *ngIf="mode === 'login'" (ngSubmit)="onLogin()">
            <div class="form-group">
              <label for="email">Email</label>
              <input id="email" [(ngModel)]="email" name="email" type="email" autocomplete="username" required placeholder="ahmed@olive.tn" />
              <span *ngIf="fieldErrors['email']" class="field-error">{{ fieldErrors['email'] }}</span>
            </div>
            <div class="form-group">
              <label for="password">Mot de passe</label>
              <input id="password" [(ngModel)]="password" name="password" type="password" autocomplete="current-password" required />
              <span *ngIf="fieldErrors['password']" class="field-error">{{ fieldErrors['password'] }}</span>
            </div>
            <button class="btn" type="submit" [disabled]="loading">{{ loading ? 'Connexion...' : 'Se connecter' }}</button>
          </form>

          <form *ngIf="mode === 'register'" (ngSubmit)="onRegister()">
            <div class="form-group">
              <label for="nomComplet">Nom complet</label>
              <input id="nomComplet" [(ngModel)]="nomComplet" name="nomComplet" autocomplete="name" required />
              <span *ngIf="fieldErrors['nomComplet']" class="field-error">{{ fieldErrors['nomComplet'] }}</span>
            </div>
            <div class="form-group">
              <label for="regEmail">Email</label>
              <input id="regEmail" [(ngModel)]="regEmail" name="regEmail" type="email" autocomplete="email" required />
              <span *ngIf="fieldErrors['email']" class="field-error">{{ fieldErrors['email'] }}</span>
            </div>
            <div class="form-group">
              <label for="regPassword">Mot de passe</label>
              <input id="regPassword" [(ngModel)]="regPassword" name="regPassword" type="password" autocomplete="new-password" required />
              <span *ngIf="fieldErrors['password']" class="field-error">{{ fieldErrors['password'] }}</span>
            </div>
            <div class="form-group">
              <label for="role">Profil</label>
              <select id="role" [(ngModel)]="role" name="role">
                <option value="AGRICULTEUR">Agriculteur</option>
                <option value="RESPONSABLE">Responsable coopérative</option>
              </select>
            </div>
            <div class="form-group" *ngIf="role === 'AGRICULTEUR'">
              <label for="region">Région</label>
              <input id="region" [(ngModel)]="region" name="region" placeholder="Sfax" />
            </div>
            <ng-container *ngIf="role === 'RESPONSABLE'">
              <div class="form-group">
                <label for="typeResponsable">Fonction</label>
                <select id="typeResponsable" [(ngModel)]="typeResponsable" name="typeResponsable">
                  <option value="RESPONSABLE_COLLECTE">Responsable de collecte</option>
                  <option value="RESPONSABLE_LOGISTIQUE">Responsable logistique</option>
                  <option value="CHEF_EQUIPE">Chef d'équipe</option>
                  <option value="RESPONSABLE_PRESSOIR">Responsable du pressoir</option>
                </select>
              </div>
              <div class="form-group">
                <label for="zoneAffectee">Zone affectée</label>
                <input id="zoneAffectee" [(ngModel)]="zoneAffectee" name="zoneAffectee" placeholder="Sfax Nord" />
              </div>
            </ng-container>
            <button class="btn" type="submit" [disabled]="loading">{{ loading ? 'Envoi...' : 'Demander un compte' }}</button>
          </form>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .login-page { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); min-height: 100vh; background: var(--paper); }
    .side { position: relative; background: var(--sage); display: flex; flex-direction: column; padding: clamp(24px, 4vw, 48px); overflow: hidden; }
    .side::after {
      content: ''; position: absolute; top: 0; bottom: 0; right: -1px; width: 46px;
      background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 46 600' preserveAspectRatio='none'%3E%3Cpath d='M46 0C20 60 40 120 22 190S34 300 18 370 36 500 24 600H46Z' fill='%23f6efe0'/%3E%3C/svg%3E") right / 100% 100% no-repeat;
    }
    .back { font-family: var(--font-display); font-style: italic; font-size: 1.2rem; color: var(--olive-deep); text-decoration: none; align-self: flex-start; }
    .back:hover { text-decoration: underline wavy; text-underline-offset: 5px; }
    .side__body { margin-top: clamp(28px, 6vh, 72px); display: flex; flex-direction: column; gap: 12px; max-width: 30ch; }
    .side h2 { font-size: clamp(2.4rem, 4.4vw, 3.6rem); }
    .side h2 em { color: var(--olive-deep); }
    .lede { color: var(--ink-soft); font-size: 1.1rem; }
    .side__tree { margin-top: auto; width: min(100%, 380px); align-self: center; padding-top: 24px; }

    .panel { display: flex; justify-content: center; align-items: center; padding: clamp(24px, 4vw, 56px); }
    .login-card {
      width: 100%; max-width: 460px; background: var(--paper-soft);
      border: 1.4px solid rgba(107, 74, 50, .5); border-radius: 34px 24px 36px 22px / 24px 36px 22px 34px;
      padding: clamp(24px, 4vw, 40px); box-shadow: 0 28px 50px -34px rgba(58, 42, 28, .6);
    }
    h1 { font-size: clamp(2.4rem, 4.4vw, 3.2rem); color: var(--olive-deep); }
    .welcome { font-family: var(--font-hand); font-size: 1.7rem; color: var(--olive-line); margin: 2px 0 18px; }
    .tabs { display: flex; gap: 6px; border-bottom: 1.4px dashed rgba(107, 74, 50, .45); margin-bottom: 22px; }
    .tab-btn { flex: 1; background: none; border: 0; padding: 10px 12px; cursor: pointer; font-family: var(--font-display); font-style: italic; font-size: 1.35rem; color: var(--muted); border-radius: 18px 18px 0 0; transition: color .2s, background-color .2s; }
    .tab-btn:hover { color: var(--olive-deep); }
    .tab-btn.active { background: var(--sage-soft); color: var(--olive-deep); box-shadow: inset 0 -3px 0 var(--olive); }

    form { display: flex; flex-direction: column; gap: 14px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    label { font-family: var(--font-display); font-style: italic; font-size: 1.2rem; color: var(--ink-soft); }
    input, select {
      min-height: 50px; padding: 0 16px; font-family: var(--font-body); font-size: 1.02rem; color: var(--ink);
      border: 1.4px solid rgba(107, 74, 50, .6); border-radius: 16px 11px 15px 12px / 12px 16px 11px 15px; background: #fffdf6;
    }
    input:focus, select:focus { outline: none; border-color: var(--olive); box-shadow: 0 0 0 4px rgba(138, 154, 91, .28); }
    .field-error { color: #8e2f20; font-size: 0.88rem; }
    .btn {
      width: 100%; min-height: 54px; margin-top: 6px; background: var(--olive); color: var(--paper-soft); cursor: pointer;
      border: 1.5px solid var(--olive-deep); border-radius: 28px 20px 26px 18px / 20px 28px 18px 26px;
      font-family: var(--font-display); font-style: italic; font-size: 1.35rem; transition: background-color .2s, transform .2s;
    }
    .btn:hover:not(:disabled) { background: var(--olive-deep); transform: rotate(-.8deg) translateY(-1px); }
    .btn:disabled { opacity: .6; cursor: not-allowed; }
    .alert { padding: 11px 16px; margin-bottom: 16px; border-radius: 18px 12px 16px 12px / 12px 18px 12px 16px; font-weight: 500; }
    .alert-error { background: #f6ddd4; color: #8e2f20; border: 1px solid rgba(142, 47, 32, .35); }
    .alert-ok { background: #dbe5c0; color: #34421f; border: 1px solid rgba(63, 77, 44, .35); }

    @media (max-width: 860px) {
      .login-page { grid-template-columns: minmax(0, 1fr); }
      .side { padding: 20px 18px 8px; }
      .side::after { display: none; }
      .side__body { margin-top: 14px; }
      .side__tree { width: 180px; margin-top: 0; }
      .panel { padding: 18px 14px; }
      .login-card { padding: 22px 16px; }
      .tab-btn { font-size: 1.15rem; padding: 8px 6px; }
    }
  `]
})
export class LoginComponent implements OnInit {
  mode: 'login' | 'register' = 'login';
  email = '';
  password = '';
  nomComplet = '';
  regEmail = '';
  regPassword = '';
  role: Role = 'AGRICULTEUR';
  typeResponsable: TypeResponsable = 'RESPONSABLE_COLLECTE';
  region = 'Sfax';
  zoneAffectee = 'Sfax Nord';
  loading = false;
  error = '';
  success = '';
  fieldErrors: Record<string, string> = {};

  constructor(private auth: AuthService, private router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    if (this.router.url.includes('register') || this.route.snapshot.queryParamMap.get('mode') === 'register') {
      this.mode = 'register';
    }
  }

  switchMode(m: 'login' | 'register'): void {
    this.mode = m;
    this.error = '';
    this.success = '';
    this.fieldErrors = {};
  }

  onLogin(): void {
    this.error = '';
    this.success = '';
    this.fieldErrors = {};
    this.loading = true;
    this.auth.login(this.email, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        this.router.navigate([this.auth.homeFor(res.user)]);
      },
      error: (err) => {
        this.loading = false;
        this.error = extractErrorMessage(err);
        this.fieldErrors = extractFieldErrors(err);
      }
    });
  }

  onRegister(): void {
    this.error = '';
    this.success = '';
    this.fieldErrors = {};
    this.loading = true;
    this.auth.register({
      nomComplet: this.nomComplet,
      email: this.regEmail,
      password: this.regPassword,
      role: this.role,
      typeResponsable: this.role === 'RESPONSABLE' ? this.typeResponsable : undefined,
      region: this.role === 'AGRICULTEUR' ? this.region : undefined,
      zoneAffectee: this.role === 'RESPONSABLE' ? this.zoneAffectee : undefined
    }).subscribe({
      next: (u) => {
        this.loading = false;
        this.success = `Compte ${u.email} créé (${u.statutCompte}). En attente d'activation par l'administrateur.`;
      },
      error: (err) => {
        this.loading = false;
        this.error = extractErrorMessage(err);
        this.fieldErrors = extractFieldErrors(err);
      }
    });
  }
}
