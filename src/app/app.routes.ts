import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', loadChildren: () => import('./architecture/dashboard/dashboard.routes').then(m => m.routes) },
  { path: 'auth', loadChildren: () => import('./auth/auth.routes').then(m => m.routes) },
  { path: 'catalogs', loadChildren: () => import('./catalogs/catalogs.routes').then(m => m.routes) },
  { path: 'billing', loadChildren: () => import('./billing/billing.routes').then(m => m.routes) },
  { path: 'invoices', loadChildren: () => import('./invoices/invoices.routes').then(m => m.routes) },
  { path: 'community', loadChildren: () => import('./community/community.routes').then(m => m.routes) },
  { path: '**', redirectTo: 'dashboard' },
];
