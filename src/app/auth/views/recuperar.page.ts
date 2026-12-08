import { Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { RecuperarController } from '../controllers/recuperar.controller';

@Component({
  imports: [ReactiveFormsModule, RouterLink, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonSpinner, IonTitle, IonToolbar],
  providers: [RecuperarController],
  templateUrl: './recuperar.page.html',
  styleUrls: ['./auth.shared.scss', './recuperar.page.scss'],
})
export class RecuperarPage {
  protected readonly controller = inject(RecuperarController);

  ionViewDidLeave(): void {
    this.controller.claveTemporal.set(null);
  }
}
