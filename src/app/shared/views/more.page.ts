import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  imports: [RouterLink, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar],
  template: `
    <ion-header><ion-toolbar><ion-title>Más</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <ion-list>
        <ion-item routerLink="/community" detail><ion-label>Comunidad</ion-label></ion-item>
        <ion-item routerLink="/auth/profile" detail><ion-label>Mi perfil</ion-label></ion-item>
      </ion-list>
    </ion-content>
  `,
  styles: `ion-title { color: var(--nf-navy, #10243a); } ion-item { --min-height: 48px; }`,
})
export class MorePage {}
