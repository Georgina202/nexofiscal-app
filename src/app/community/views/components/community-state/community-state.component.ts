import { Component, input, output } from '@angular/core';
import { RouterLink, type Params } from '@angular/router';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  alertCircleOutline,
  chatbubblesOutline,
  cloudOfflineOutline,
  filmOutline,
  lockClosedOutline,
  newspaperOutline,
} from 'ionicons/icons';

addIcons({
  alertCircleOutline,
  chatbubblesOutline,
  cloudOfflineOutline,
  filmOutline,
  lockClosedOutline,
  newspaperOutline,
});

@Component({
  selector: 'app-community-state',
  imports: [RouterLink, IonButton, IonIcon],
  template: `
    <section class="state-panel" [class.error]="tone() === 'error'" role="status">
      <div class="state-icon" aria-hidden="true"><ion-icon [name]="icon()" /></div>
      <div class="state-copy">
        <h2>{{ title() }}</h2>
        <p>{{ message() }}</p>
      </div>
      @if (actionLabel()) {
        @if (actionLink()) {
          <ion-button class="state-action" fill="outline" [routerLink]="actionLink()"
            [queryParams]="actionQueryParams()">
            {{ actionLabel() }}
          </ion-button>
        } @else {
          <ion-button class="state-action" fill="outline" (click)="action.emit()">
            {{ actionLabel() }}
          </ion-button>
        }
      }
    </section>
  `,
  styleUrl: '../../community-page.scss',
})
export class CommunityStateComponent {
  readonly icon = input('alert-circle-outline');
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly tone = input<'default' | 'error'>('default');
  readonly actionLabel = input<string | null>(null);
  readonly actionLink = input<string | null>(null);
  readonly actionQueryParams = input<Params | null>(null);
  readonly action = output<void>();
}
