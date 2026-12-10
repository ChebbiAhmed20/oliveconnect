import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Declaration,
  KpiItem,
  NotificationItem,
  PublicVerger,
  Ressource,
  Tournee,
  UserSummary,
  VergerDetail
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  getPublicMap(filters: { zone?: string; variete?: string; statutRecolte?: string }): Observable<PublicVerger[]> {
    let params = new HttpParams();
    if (filters.zone) params = params.set('zone', filters.zone);
    if (filters.variete) params = params.set('variete', filters.variete);
    if (filters.statutRecolte) params = params.set('statutRecolte', filters.statutRecolte);
    return this.http.get<PublicVerger[]>('/api/map/public/vergers', { params });
  }

  getVergerDetail(id: string): Observable<VergerDetail> {
    return this.http.get<VergerDetail>(`/api/vergers/${id}`);
  }

  getMyVergers(): Observable<VergerDetail[]> {
    return this.http.get<VergerDetail[]>('/api/vergers/mine');
  }

  getAllVergers(): Observable<VergerDetail[]> {
    return this.http.get<VergerDetail[]>('/api/vergers');
  }

  createVerger(payload: Record<string, unknown>): Observable<VergerDetail> {
    return this.http.post<VergerDetail>('/api/vergers', payload);
  }

  updateVerger(id: string, payload: Record<string, unknown>): Observable<VergerDetail> {
    return this.http.put<VergerDetail>(`/api/vergers/${id}`, payload);
  }

  archiveVerger(id: string): Observable<VergerDetail> {
    return this.http.patch<VergerDetail>(`/api/vergers/${id}/archive`, {});
  }

  getDeclarations(statut?: string): Observable<Declaration[]> {
    let params = new HttpParams();
    if (statut) params = params.set('statut', statut);
    return this.http.get<Declaration[]>('/api/declarations', { params });
  }

  createDeclaration(payload: Record<string, unknown>): Observable<Declaration> {
    return this.http.post<Declaration>('/api/declarations', payload);
  }

  updateDeclaration(id: string, payload: Record<string, unknown>): Observable<Declaration> {
    return this.http.put<Declaration>(`/api/declarations/${id}`, payload);
  }

  cancelDeclaration(id: string): Observable<Declaration> {
    return this.http.patch<Declaration>(`/api/declarations/${id}/cancel`, {});
  }

  validateDeclaration(id: string): Observable<Declaration> {
    return this.http.patch<Declaration>(`/api/declarations/${id}/validate`, {});
  }

  refuseDeclaration(id: string): Observable<Declaration> {
    return this.http.patch<Declaration>(`/api/declarations/${id}/refuse`, {});
  }

  getResources(): Observable<Ressource[]> {
    return this.http.get<Ressource[]>('/api/resources');
  }

  getAvailableResources(dateDebut?: string, dateFin?: string): Observable<Ressource[]> {
    let params = new HttpParams();
    if (dateDebut) params = params.set('dateDebut', dateDebut);
    if (dateFin) params = params.set('dateFin', dateFin);
    return this.http.get<Ressource[]>('/api/resources/availability', { params });
  }

  createResource(payload: Record<string, unknown>): Observable<Ressource> {
    return this.http.post<Ressource>('/api/resources', payload);
  }

  updateResourceStatus(id: string, statut: string): Observable<Ressource> {
    return this.http.patch<Ressource>(`/api/resources/${id}/status`, { statut });
  }

  getTours(): Observable<Tournee[]> {
    return this.http.get<Tournee[]>('/api/tours');
  }

  planTour(payload: Record<string, unknown>): Observable<Tournee> {
    return this.http.post<Tournee>('/api/tours', payload);
  }

  startTour(id: string): Observable<Tournee> {
    return this.http.patch<Tournee>(`/api/tours/${id}/start`, {});
  }

  completeTour(id: string): Observable<Tournee> {
    return this.http.patch<Tournee>(`/api/tours/${id}/complete`, {});
  }

  cancelTour(id: string): Observable<Tournee> {
    return this.http.patch<Tournee>(`/api/tours/${id}/cancel`, {});
  }

  getPressReceptions(): Observable<Array<{ id: string; tourneeId: string; vergerNom: string; poidsTotalKg: number; qualite: string; dateReception: string }>> {
    return this.http.get<Array<{ id: string; tourneeId: string; vergerNom: string; poidsTotalKg: number; qualite: string; dateReception: string }>>('/api/press/receptions');
  }

  recordPressReception(payload: Record<string, unknown>): Observable<unknown> {
    return this.http.post('/api/press/receptions', payload);
  }

  getNotifications(): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>('/api/notifications');
  }

  markNotificationRead(id: string): Observable<NotificationItem> {
    return this.http.patch<NotificationItem>(`/api/notifications/${id}/read`, {});
  }

  replayFailedNotifications(): Observable<{ replayed: number }> {
    return this.http.post<{ replayed: number }>('/api/notifications/replay', {});
  }

  getKpis(filters: { periode?: string; typeKPI?: string; zone?: string }): Observable<KpiItem[]> {
    let params = new HttpParams();
    if (filters.periode) params = params.set('periode', filters.periode);
    if (filters.typeKPI) params = params.set('typeKPI', filters.typeKPI);
    if (filters.zone) params = params.set('zone', filters.zone);
    return this.http.get<KpiItem[]>('/api/kpis', { params });
  }

  recomputeKpis(periode?: string): Observable<unknown> {
    let params = new HttpParams();
    if (periode) params = params.set('periode', periode);
    return this.http.post('/api/kpis/recompute', {}, { params });
  }

  exportKpisCsv(periode?: string): Observable<Blob> {
    let params = new HttpParams();
    if (periode) params = params.set('periode', periode);
    return this.http.get('/api/kpis/export/csv', { params, responseType: 'blob' });
  }

  exportKpisPdf(periode?: string): Observable<Blob> {
    let params = new HttpParams();
    if (periode) params = params.set('periode', periode);
    return this.http.get('/api/kpis/export/pdf', { params, responseType: 'blob' });
  }

  getUsers(): Observable<UserSummary[]> {
    return this.http.get<UserSummary[]>('/api/admin/users');
  }

  updateUserStatus(id: string, statutCompte: string): Observable<UserSummary> {
    return this.http.patch<UserSummary>(`/api/admin/users/${id}/status`, { statutCompte });
  }
}
