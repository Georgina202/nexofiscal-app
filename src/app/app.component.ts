import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { IonApp, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, homeOutline, menuOutline, peopleOutline, receiptOutline } from 'ionicons/icons';
import { filter, map } from 'rxjs';

const TABS = new Set(['/dashboard', '/catalogs', '/billing', '/billing/new', '/invoices', '/more']);

@Component({
  selector: 'app-root',
  imports: [IonApp, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
  template: `
    <ion-app>
      <ion-tabs>
        @if (showTabs()) {
          <ion-tab-bar slot="bottom" aria-label="Navegación principal">
            <ion-tab-button tab="dashboard" href="/dashboard">
              <ion-icon name="home-outline" aria-hidden="true" /><ion-label>Inicio</ion-label>
            </ion-tab-button>
            <ion-tab-button tab="catalogs" href="/catalogs">
              <ion-icon name="people-outline" aria-hidden="true" /><ion-label>Catálogos</ion-label>
            </ion-tab-button>
            <ion-tab-button tab="billing" href="/billing" class="emitir">
              <ion-icon name="add-outline" aria-hidden="true" /><ion-label>Emitir</ion-label>
            </ion-tab-button>
            <ion-tab-button tab="invoices" href="/invoices">
              <ion-icon name="receipt-outline" aria-hidden="true" /><ion-label>Facturas</ion-label>
            </ion-tab-button>
            <ion-tab-button tab="more" href="/more">
              <ion-icon name="menu-outline" aria-hidden="true" /><ion-label>Más</ion-label>
            </ion-tab-button>
          </ion-tab-bar>
        }
      </ion-tabs>
    </ion-app>
  `,
  styles: `
    ion-tab-bar {
      --background: var(--nf-surface, #fff);
      --border: 1px solid var(--nf-border, #dde3ea);
      min-height: 58px;
    }

    ion-tab-button {
      --color: var(--nf-text-muted, #64748b);
      --color-selected: var(--nf-navy, #10243a);
      min-width: 0;
      min-height: 48px;
      font-weight: 500;
    }

    ion-tab-button::part(native) {
      padding-inline: 2px;
    }

    ion-tab-button ion-label {
      font-size: 12px;
      max-width: 100%;
      overflow: visible;
    }

    ion-tab-button[aria-selected="true"] {
      font-weight: 600;
    }

    .emitir {
      --background: var(--nf-navy, #10243a);
      --color: var(--nf-surface, #fff);
      --color-selected: var(--nf-surface, #fff);
      border-radius: var(--nf-radius, 12px);
      margin: 4px;
    }
  `,
})
export class AppComponent {
  private readonly router = inject(Router);
  private readonly path = toSignal(this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    map(event => event.urlAfterRedirects.split(/[?#]/, 1)[0]),
  ), { initialValue: '' });

  protected readonly showTabs = computed(() => TABS.has(this.path()));

  constructor() {
    addIcons({ addOutline, homeOutline, menuOutline, peopleOutline, receiptOutline });
  }
}
