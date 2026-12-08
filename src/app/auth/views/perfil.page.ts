import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonIcon, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cameraOutline, imagesOutline, keyOutline, logOutOutline, personCircleOutline } from 'ionicons/icons';
import { ModuleNavigationComponent } from '../../shared/views/module-navigation.component';
import { PerfilController } from '../controllers/perfil.controller';

@Component({
  imports: [RouterLink, IonButton, IonContent, IonHeader, IonIcon, IonSpinner, IonTitle, IonToolbar, ModuleNavigationComponent],
  providers: [PerfilController],
  templateUrl: './perfil.page.html',
  styleUrls: ['./auth.shared.scss', './perfil.page.scss'],
})
export class PerfilPage {
  protected readonly controller = inject(PerfilController);
  protected readonly fecha = new Intl.DateTimeFormat('es-DO', { dateStyle: 'short', timeStyle: 'short' });

  constructor() {
    addIcons({ cameraOutline, imagesOutline, keyOutline, logOutOutline, personCircleOutline });
  }

  ionViewWillEnter(): void {
    this.controller.cargar();
  }

  protected elegirFoto(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    this.controller.subirFoto(campo.files?.[0]);
    campo.value = '';
  }

  protected formatear(valor: string | null): string {
    const fecha = valor ? new Date(valor) : null;
    return fecha && !Number.isNaN(fecha.getTime()) ? this.fecha.format(fecha) : '—';
  }
}
