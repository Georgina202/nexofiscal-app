import { Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonInputPasswordToggle, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { CambiarClaveController } from '../controllers/cambiar-clave.controller';

@Component({
  imports: [ReactiveFormsModule, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonInputPasswordToggle, IonSpinner, IonTitle, IonToolbar],
  providers: [CambiarClaveController],
  templateUrl: './cambiar-clave.page.html',
  styleUrl: './auth.shared.scss',
})
export class CambiarClavePage {
  protected readonly controller = inject(CambiarClaveController);

  ionViewWillEnter(): void {
    this.controller.preparar();
  }
}
