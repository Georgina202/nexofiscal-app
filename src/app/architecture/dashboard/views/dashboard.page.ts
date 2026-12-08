import { Component, inject } from '@angular/core';
import { IonButton, IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { ModuleNavigationComponent } from '../../../shared/views/module-navigation.component';
import { DashboardController } from '../controllers/dashboard.controller';

@Component({
  imports: [IonButton, IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar, ModuleNavigationComponent],
  providers: [DashboardController],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage {
  protected readonly controller = inject(DashboardController);
  protected readonly currencyFormat = new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' });
  protected readonly countFormat = new Intl.NumberFormat('es-DO');

  ionViewWillEnter(): void {
    this.controller.load();
  }
}
