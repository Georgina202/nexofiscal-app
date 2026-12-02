import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, RouterLink],
  template: `
    <ion-header><ion-toolbar><ion-title>NexoFiscal</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <h1>{{ title }}</h1>
      <p>Módulo pendiente de implementación.</p>
      <nav aria-label="Módulos de NexoFiscal">
        <ul>
          <li><a routerLink="/dashboard">Panel</a></li>
          <li><a routerLink="/auth">Acceso</a></li>
          <li><a routerLink="/catalogs">Catálogos</a></li>
          <li><a routerLink="/billing">Facturación</a></li>
          <li><a routerLink="/invoices">Facturas</a></li>
          <li><a routerLink="/community">Comunidad</a></li>
        </ul>
      </nav>
    </ion-content>
  `,
})
export class FeatureShellComponent {
  protected readonly title = inject(ActivatedRoute).snapshot.title;
}
