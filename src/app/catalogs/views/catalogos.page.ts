import { Component, inject } from '@angular/core';
import {
  IonBadge,
  IonButton,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, alertCircleOutline, cubeOutline, peopleOutline, trashOutline } from 'ionicons/icons';
import { CatalogosController } from '../controllers/catalogos.controller';
import { formatoDop } from '../models/formato';

@Component({
  imports: [
    IonBadge,
    IonButton,
    IonContent,
    IonFooter,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
  providers: [CatalogosController],
  templateUrl: './catalogos.page.html',
  styleUrl: './catalogos.page.scss',
})
export class CatalogosPage {
  protected readonly controller = inject(CatalogosController);
  protected readonly dinero = formatoDop;

  constructor() {
    addIcons({ addOutline, alertCircleOutline, cubeOutline, peopleOutline, trashOutline });
  }

  ionViewWillEnter(): void {
    this.controller.entrar();
  }
}
