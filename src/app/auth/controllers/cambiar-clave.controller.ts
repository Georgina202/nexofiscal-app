import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { destinoSeguro } from '../services/return-url';
import { SessionStore } from '../services/session.store';
import { CLAVE_NUEVA, igualA } from './validadores';
import { EstadoEnvio } from './envio';

@Injectable()
export class CambiarClaveController {
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);

  /** Con clave temporal el cambio es obligatorio y la API no exige la contraseña actual. */
  readonly obligatorio = signal(false);
  private regreso: string | null = null;
  readonly envio = new EstadoEnvio(inject(DestroyRef));
  readonly form = inject(FormBuilder).nonNullable.group({
    actual: [''],
    nueva: ['', CLAVE_NUEVA],
    confirmar: ['', [Validators.required, igualA('nueva')]],
  });

  constructor() {
    this.form.controls.nueva.valueChanges.subscribe(() => this.form.controls.confirmar.updateValueAndValidity());
  }

  preparar(): void {
    const obligatorio = this.session.debeCambiarClave();
    this.obligatorio.set(obligatorio);
    this.regreso = this.router.parseUrl(this.router.url).queryParamMap.get('returnUrl');
    this.form.reset();
    this.form.controls.actual.setValidators(obligatorio ? [] : [Validators.required]);
    this.form.controls.actual.updateValueAndValidity();
  }

  cambiar(): void {
    const obligatorio = this.obligatorio();
    this.envio.enviar(this.form, () => {
      const { actual, nueva } = this.form.getRawValue();
      return this.auth.cambiarClave(nueva, obligatorio ? undefined : actual);
    }, async mensaje => {
      this.form.reset();
      const aviso = await this.toast.create({ message: mensaje, color: 'success', duration: 2500 });
      await aviso.present();
      void this.router.navigateByUrl(obligatorio ? destinoSeguro(this.regreso) : '/auth/profile', { replaceUrl: true });
    });
  }
}
