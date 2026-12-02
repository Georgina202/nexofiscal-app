import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Panel',
    loadComponent: () => import('./views/dashboard.page').then(m => m.DashboardPage),
  },
];
