import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Comunidad',
    loadComponent: () => import('../shared/views/feature-shell.component').then(m => m.FeatureShellComponent),
  },
];
