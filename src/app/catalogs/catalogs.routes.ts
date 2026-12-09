import type { Routes } from '@angular/router';

// La sesión se exige en `app.routes.ts` (`canActivate: [requireSession]` sobre `/catalogs`).
export const routes: Routes = [
  {
    path: '',
    title: 'Catálogos',
    loadComponent: () => import('./views/catalogos.page').then(m => m.CatalogosPage),
  },
  {
    path: 'customers/new',
    title: 'Nuevo cliente',
    loadComponent: () => import('./views/cliente-form.page').then(m => m.ClienteFormPage),
  },
  {
    path: 'customers/:id/edit',
    title: 'Editar cliente',
    loadComponent: () => import('./views/cliente-form.page').then(m => m.ClienteFormPage),
  },
  {
    path: 'products/new',
    title: 'Nuevo producto',
    loadComponent: () => import('./views/producto-form.page').then(m => m.ProductoFormPage),
  },
  {
    path: 'products/:id/edit',
    title: 'Editar producto',
    loadComponent: () => import('./views/producto-form.page').then(m => m.ProductoFormPage),
  },
];
