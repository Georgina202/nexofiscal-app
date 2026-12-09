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
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { alertCircleOutline } from 'ionicons/icons';
import { ProductoFormController } from '../controllers/producto-form.controller';
import { TASAS_ITBIS, TIPOS_BIEN_SERVICIO } from '../models/producto';

@Component({
  imports: [
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToggle,
    IonToolbar,
    ReactiveFormsModule,
  ],
  providers: [ProductoFormController],
  templateUrl: './producto-form.page.html',
  styleUrl: './formulario.page.scss',
})
export class ProductoFormPage {
  protected readonly controller = inject(ProductoFormController);
  protected readonly tasas = TASAS_ITBIS;
  protected readonly tipos = TIPOS_BIEN_SERVICIO;
  private readonly ruta = inject(ActivatedRoute);

  constructor() {
    addIcons({ alertCircleOutline });
  }

  ionViewWillEnter(): void {
    this.controller.iniciar(this.ruta.snapshot.paramMap.get('id'));
  }
}
