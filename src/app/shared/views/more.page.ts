import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chatbubblesOutline, personCircleOutline } from 'ionicons/icons';

@Component({
  imports: [RouterLink, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonTitle, IonToolbar],
  template: `
    <ion-header><ion-toolbar><ion-title>Más</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <ion-list class="destinations" aria-label="Opciones">
        <ion-item routerLink="/community" lines="none" detail>
          <span class="icon-badge community" slot="start" aria-hidden="true">
            <ion-icon name="chatbubbles-outline" />
          </span>
          <ion-label>
            <h2>Comunidad</h2>
            <p>Noticias, videos y foro</p>
          </ion-label>
        </ion-item>
        <ion-item routerLink="/auth/profile" lines="none" detail>
          <span class="icon-badge" slot="start" aria-hidden="true">
            <ion-icon name="person-circle-outline" />
          </span>
          <ion-label>
            <h2>Mi perfil</h2>
            <p>Datos de cuenta y seguridad</p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  `,
  styles: `
    :host {
      --more-navy: var(--nf-navy, #10243a);
      --more-green: var(--nf-green, #397b61);
      --more-surface: var(--nf-surface, #fff);
      --more-border: var(--nf-border, #dde3ea);
      --more-muted: var(--nf-text-muted, #64748b);
      --more-space: var(--nf-space-md, 16px);
      --more-touch: var(--nf-touch, 48px);
      --more-radius: var(--nf-radius, 12px);
    }

    ion-header { box-shadow: none; border-bottom: 1px solid var(--more-border); }
    ion-header::after { display: none; }
    ion-title { color: var(--more-navy); }
    ion-content { --background: var(--nf-bg, #f4f6f9); }

    .destinations {
      display: grid;
      gap: var(--more-space);
      max-width: 40rem;
      margin-inline: auto;
      padding: 0;
      background: transparent;
    }

    ion-item {
      --background: var(--more-surface);
      --min-height: var(--more-touch);
      --padding-start: var(--more-space);
      --inner-padding-end: var(--more-space);
      --detail-icon-color: var(--more-navy);
      --detail-icon-opacity: .65;
      border: 1px solid var(--more-border);
      border-radius: var(--more-radius);
      overflow: hidden;
    }

    ion-label { margin-block: var(--more-space); }
    ion-label h2 {
      color: var(--more-navy);
      font-size: var(--nf-font-body, 16px);
      font-weight: 600;
    }

    ion-label p {
      color: var(--more-muted);
      font-size: var(--nf-font-small, 14px);
      white-space: normal;
    }

    .icon-badge {
      position: relative;
      isolation: isolate;
      display: grid;
      place-items: center;
      flex: 0 0 var(--more-touch);
      height: var(--more-touch);
      margin-inline-end: var(--more-space);
      color: var(--more-navy);
      font-size: var(--nf-font-title, 24px);
    }

    .icon-badge::before {
      position: absolute;
      z-index: -1;
      inset: 0;
      border-radius: var(--more-radius);
      background: currentColor;
      opacity: .10;
      content: '';
    }

    .community { color: var(--more-green); }
  `,
})
export class MorePage {
  constructor() {
    addIcons({ chatbubblesOutline, personCircleOutline });
  }
}
