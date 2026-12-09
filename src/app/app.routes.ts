import type { Routes } from '@angular/router';
import { requireSession } from './auth/services/session.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', canActivate: [requireSession], loadChildren: () => import('./architecture/dashboard/dashboard.routes').then(m => m.routes) },
  { path: 'auth', loadChildren: () => import('./auth/auth.routes').then(m => m.routes) },
  { path: 'catalogs', canActivate: [requireSession], loadChildren: () => import('./catalogs/catalogs.routes').then(m => m.routes) },
  { path: 'billing', canActivate: [requireSession], loadChildren: () => import('./billing/billing.routes').then(m => m.routes) },
  { path: 'invoices', canActivate: [requireSession], loadChildren: () => import('./invoices/invoices.routes').then(m => m.routes) },
  { path: 'community', canActivate: [requireSession], loadChildren: () => import('./community/community.routes').then(m => m.routes) },
  { path: 'more', title: 'Más', canActivate: [requireSession], loadComponent: () => import('./shared/views/more.page').then(m => m.MorePage) },
  { path: '**', redirectTo: 'dashboard' },
];
