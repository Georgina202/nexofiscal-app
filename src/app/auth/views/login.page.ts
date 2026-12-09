import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonInput, IonInputPasswordToggle, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { LoginController } from '../controllers/login.controller';

@Component({
  imports: [ReactiveFormsModule, RouterLink, IonButton, IonContent, IonHeader, IonInput, IonInputPasswordToggle, IonSpinner, IonTitle, IonToolbar],
  providers: [LoginController],
  templateUrl: './login.page.html',
  styleUrl: './auth.shared.scss',
})
export class LoginPage {
  protected readonly controller = inject(LoginController);
  protected readonly sesionExpirada = signal(false);
  private readonly router = inject(Router);

  /** Ionic reutiliza la página, así que los parámetros se leen cada vez que se muestra. */
  ionViewWillEnter(): void {
    const parametros = this.router.parseUrl(this.router.url).queryParamMap;
    this.sesionExpirada.set(parametros.has('expirada'));
    this.controller.preparar(parametros.get('correo'), parametros.get('returnUrl'));
  }
}
