import { Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonInputPasswordToggle, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { RegistroController } from '../controllers/registro.controller';

@Component({
  imports: [ReactiveFormsModule, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonInputPasswordToggle, IonSpinner, IonTitle, IonToolbar],
  providers: [RegistroController],
  templateUrl: './registro.page.html',
  styleUrl: './auth.shared.scss',
})
export class RegistroPage {
  protected readonly controller = inject(RegistroController);
}
