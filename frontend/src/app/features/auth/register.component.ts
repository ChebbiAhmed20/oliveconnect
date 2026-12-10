import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Role, TypeResponsable, extractErrorMessage } from '../../core/models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container" style="max-width: 480px;">
      <div class="card">
        <h2>Request Account</h2>
        <div *ngIf="error" class="error-box">{{ error }}</div>
        <div *ngIf="success" class="success-box">{{ success }}</div>
        <form (ngSubmit)="submit()">
          <div class="form-row">
            <label>Full Name</label>
            <input name="nomComplet" [(ngModel)]="nomComplet" required />
          </div>
          <div class="form-row">
            <label>Email</label>
            <input type="email" name="email" [(ngModel)]="email" required />
          </div>
          <div class="form-row">
            <label>Password</label>
            <input type="password" name="password" [(ngModel)]="password" required />
          </div>
          <div class="form-row">
            <label>Role</label>
            <select name="role" [(ngModel)]="role">
              <option value="AGRICULTEUR">Farmer (Agriculteur)</option>
              <option value="RESPONSABLE">Cooperative Manager</option>
            </select>
          </div>
          <div class="form-row" *ngIf="role === 'AGRICULTEUR'">
            <label>Region</label>
            <input name="region" [(ngModel)]="region" />
          </div>
          <div class="form-row" *ngIf="role === 'RESPONSABLE'">
            <label>Manager Type</label>
            <select name="typeResponsable" [(ngModel)]="typeResponsable">
              <option value="RESPONSABLE_COLLECTE">Collection Manager</option>
              <option value="RESPONSABLE_LOGISTIQUE">Logistics Manager</option>
              <option value="CHEF_EQUIPE">Team Leader</option>
              <option value="RESPONSABLE_PRESSOIR">Press Manager</option>
            </select>
          </div>
          <button type="submit" [disabled]="loading">{{ loading ? 'Submitting...' : 'Submit Request' }}</button>
        </form>
        <p style="margin-top: 1rem;"><a routerLink="/auth/login">Back to Sign In</a></p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  nomComplet = '';
  email = '';
  password = '';
  role: Role = 'AGRICULTEUR';
  typeResponsable: TypeResponsable = 'RESPONSABLE_COLLECTE';
  region = 'Sfax';
  loading = false;
  error = '';
  success = '';

  constructor(private auth: AuthService) {}

  submit(): void {
    this.error = '';
    this.success = '';
    this.loading = true;
    this.auth.register({
      nomComplet: this.nomComplet,
      email: this.email,
      password: this.password,
      role: this.role,
      typeResponsable: this.role === 'RESPONSABLE' ? this.typeResponsable : undefined,
      region: this.role === 'AGRICULTEUR' ? this.region : undefined
    }).subscribe({
      next: (u) => {
        this.loading = false;
        this.success = `Account ${u.email} created (${u.statutCompte}). Wait for administrator activation.`;
      },
      error: (err) => {
        this.loading = false;
        this.error = extractErrorMessage(err);
      }
    });
  }
}
