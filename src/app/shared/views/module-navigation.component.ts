import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-module-navigation',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav aria-label="Módulos de NexoFiscal">
      <ul>
        <li><a routerLink="/dashboard" routerLinkActive="active" ariaCurrentWhenActive="page">Panel</a></li>
        <li><a routerLink="/auth" routerLinkActive="active" ariaCurrentWhenActive="page">Acceso</a></li>
        <li><a routerLink="/catalogs" routerLinkActive="active" ariaCurrentWhenActive="page">Catálogos</a></li>
        <li><a routerLink="/billing" routerLinkActive="active" ariaCurrentWhenActive="page">Facturación</a></li>
        <li><a routerLink="/invoices" routerLinkActive="active" ariaCurrentWhenActive="page">Facturas</a></li>
        <li><a routerLink="/community" routerLinkActive="active" ariaCurrentWhenActive="page">Comunidad</a></li>
      </ul>
    </nav>
  `,
  styles: `
    ul { display: flex; flex-wrap: wrap; gap: .65rem 1rem; list-style: none; margin: 0; padding: 0; }
    a.active { font-weight: 700; }
  `,
})
export class ModuleNavigationComponent {}
