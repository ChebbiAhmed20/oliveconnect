import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResponse, Role, TypeResponsable, UserSummary } from './models';

const TOKEN_KEY = 'oliveconnect_token';
const USER_KEY = 'oliveconnect_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<UserSummary | null>(this.loadUser());

  constructor(private http: HttpClient) {}

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', { email, password }).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        this.user.set(res.user);
      })
    );
  }

  register(payload: {
    nomComplet: string;
    email: string;
    password: string;
    role: Role;
    typeResponsable?: TypeResponsable;
    region?: string;
    zoneAffectee?: string;
  }): Observable<UserSummary> {
    return this.http.post<UserSummary>('/api/auth/register', payload);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
  }

  hasAnyRole(allowed: string[]): boolean {
    const u = this.user();
    if (!u) return false;
    if (allowed.includes(u.role)) return true;
    return !!u.typeResponsable && allowed.includes(u.typeResponsable);
  }

  homeFor(u: UserSummary | null): string {
    if (!u) return '/map';
    if (u.role === 'ADMINISTRATEUR') return '/admin';
    if (u.role === 'AGRICULTEUR') return '/declarations';
    if (u.typeResponsable === 'RESPONSABLE_LOGISTIQUE') return '/resources';
    if (u.typeResponsable === 'RESPONSABLE_PRESSOIR') return '/dashboard';
    return '/tours';
  }

  private loadUser(): UserSummary | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserSummary;
    } catch {
      return null;
    }
  }
}
