import type { Routes } from '@angular/router';

// Emisión de facturas (responsable: Elnni).
// La pantalla maneja la falta de sesión por su cuenta (muestra "Inicia sesión"),
// así el equipo puede revisarla antes de que el login esté integrado.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'new' },
  {
    path: 'new',
    title: 'Nueva factura',
    loadComponent: () => import('./views/nueva-factura.page').then(m => m.NuevaFacturaPage),
  },
];
