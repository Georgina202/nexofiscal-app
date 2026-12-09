import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Facturas',
    loadComponent: () => import('./views/invoices.page').then(m => m.InvoicesPage),
  },
  {
    path: ':id',
    title: 'Detalle de factura',
    loadComponent: () => import('./views/invoice-detail.page').then(m => m.InvoiceDetailPage),
  },
];
