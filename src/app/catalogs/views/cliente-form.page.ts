import { Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { alertCircleOutline, checkmarkCircleOutline, searchOutline } from 'ionicons/icons';
import { ClienteFormController } from '../controllers/cliente-form.controller';

@Component({
  imports: [
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToolbar,
    ReactiveFormsModule,
  ],
  providers: [ClienteFormController],
  templateUrl: './cliente-form.page.html',
  styleUrl: './formulario.page.scss',
})
export class ClienteFormPage {
  protected readonly controller = inject(ClienteFormController);
  private readonly ruta = inject(ActivatedRoute);

  constructor() {
    addIcons({ alertCircleOutline, checkmarkCircleOutline, searchOutline });
  }

  ionViewWillEnter(): void {
    this.controller.iniciar(this.ruta.snapshot.paramMap.get('id'));
  }
}
