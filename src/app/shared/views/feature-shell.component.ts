import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { ModuleNavigationComponent } from './module-navigation.component';

@Component({
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, ModuleNavigationComponent],
  template: `
    <ion-header><ion-toolbar><ion-title>NexoFiscal</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <h1>{{ title }}</h1>
      <p>Módulo pendiente de implementación.</p>
      <app-module-navigation />
    </ion-content>
  `,
})
export class FeatureShellComponent {
  protected readonly title = inject(ActivatedRoute).snapshot.title;
}
