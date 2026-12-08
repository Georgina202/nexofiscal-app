import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList,
  IonSearchbar, IonSegment, IonSegmentButton, IonSelect, IonSelectOption, IonSpinner, IonTitle, IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline, alertCircleOutline, arrowBackOutline, checkmarkCircleOutline, closeCircleOutline,
  locationOutline, personOutline, removeOutline, timeOutline, trashOutline,
} from 'ionicons/icons';
import { NuevaFacturaController } from '../controllers/nueva-factura.controller';
import { EstadoDgii, FORMAS_PAGO, TipoEcf } from '../models/factura';

@Component({
  imports: [
    IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList,
    IonSearchbar, IonSegment, IonSegmentButton, IonSelect, IonSelectOption, IonSpinner, IonTitle, IonToolbar,
    RouterLink,
  ],
  providers: [NuevaFacturaController],
  templateUrl: './nueva-factura.page.html',
  styleUrl: './nueva-factura.page.scss',
})
export class NuevaFacturaPage {
  protected readonly controller = inject(NuevaFacturaController);
  protected readonly formasPago = FORMAS_PAGO;
  protected readonly pasos = ['Comprobante y cliente', 'Productos y cantidades', 'ITBIS y total'] as const;
  private readonly moneda = new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' });

  constructor() {
    addIcons({
      addOutline, alertCircleOutline, arrowBackOutline, checkmarkCircleOutline, closeCircleOutline,
      locationOutline, personOutline, removeOutline, timeOutline, trashOutline,
    });
  }

  protected rd(monto: number): string {
    return this.moneda.format(monto);
  }

  protected nombreTipo(tipo: TipoEcf | string): string {
    return tipo === '31' ? 'Crédito fiscal (31)' : 'Consumo (32)';
  }

  protected tituloEstado(estado: EstadoDgii): string {
    switch (estado) {
      case 'aceptado': return 'Factura aceptada';
      case 'aceptado_obs': return 'Aceptada con observaciones';
      case 'rechazado': return 'Factura rechazada';
      default: return 'En revisión de la DGII';
    }
  }

  protected iconoEstado(estado: EstadoDgii): string {
    switch (estado) {
      case 'aceptado':
      case 'aceptado_obs': return 'checkmark-circle-outline';
      case 'rechazado': return 'close-circle-outline';
      default: return 'time-outline';
    }
  }

  protected elegirTipo(evento: Event): void {
    const tipo = this.valorDe(evento);
    if (tipo === '31' || tipo === '32') {
      this.controller.elegirTipo(tipo);
    }
  }

  protected valorDe(evento: Event): string {
    return String((evento as CustomEvent<{ value?: unknown }>).detail?.value ?? '');
  }
}
