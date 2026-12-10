import { Routes } from '@angular/router';
import { roleGuard } from './core/role.guard';
import { LayoutComponent } from './shared/layout/layout.component';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { MapComponent } from './features/map/map.component';
import { VergersComponent } from './features/vergers/vergers.component';
import { DeclarationsComponent } from './features/declarations/declarations.component';
import { ToursComponent } from './features/tours/tours.component';
import { ResourcesComponent } from './features/resources/resources.component';
import { NotificationsComponent } from './features/notifications/notifications.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { AdminComponent } from './features/admin/admin.component';

export const routes: Routes = [
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: 'map', pathMatch: 'full' },
      { path: 'map', component: MapComponent },
      {
        path: 'vergers',
        component: VergersComponent,
        canActivate: [roleGuard],
        data: { roles: ['AGRICULTEUR', 'RESPONSABLE_COLLECTE', 'ADMINISTRATEUR'] }
      },
      {
        path: 'declarations',
        component: DeclarationsComponent,
        canActivate: [roleGuard],
        data: { roles: ['AGRICULTEUR', 'RESPONSABLE_COLLECTE', 'ADMINISTRATEUR'] }
      },
      {
        path: 'tours',
        component: ToursComponent,
        canActivate: [roleGuard],
        data: { roles: ['RESPONSABLE', 'ADMINISTRATEUR'] }
      },
      {
        path: 'resources',
        component: ResourcesComponent,
        canActivate: [roleGuard],
        data: { roles: ['RESPONSABLE', 'ADMINISTRATEUR'] }
      },
      {
        path: 'notifications',
        component: NotificationsComponent,
        canActivate: [roleGuard]
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [roleGuard]
      },
      {
        path: 'admin',
        component: AdminComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRATEUR'] }
      }
    ]
  },
  { path: '**', redirectTo: 'map' }
];
