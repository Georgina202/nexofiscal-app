import { DestroyRef, inject, Injectable } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { conRegreso, destinoSeguro } from '../services/return-url';
import { CORREO } from './validadores';
import { EstadoEnvio } from './envio';

@Injectable()
export class LoginController {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly envio = new EstadoEnvio(inject(DestroyRef));
  readonly form = inject(FormBuilder).nonNullable.group({
    correo: ['', CORREO],
    clave: ['', Validators.required],
  });

  /** Ruta interna a la que se vuelve tras el login (parámetro `returnUrl`). */
  private regreso: string | null = null;

  /** Ionic reutiliza la página: al volver a mostrarla se limpia y se rellena lo conocido. */
  preparar(correo: string | null, regreso: string | null): void {
    this.regreso = regreso;
    this.form.reset({ correo: correo ?? this.form.controls.correo.value, clave: '' });
    this.envio.error.set(null);
  }

  iniciarSesion(): void {
    this.envio.enviar(this.form, () => {
      const { correo, clave } = this.form.getRawValue();
      return this.auth.iniciarSesion(correo.trim(), clave);
    }, sesion => {
      if (sesion.debeCambiarClave) {
        void this.router.navigate(['/auth/change-password'], { queryParams: conRegreso(this.regreso), replaceUrl: true });
      } else {
        void this.router.navigateByUrl(destinoSeguro(this.regreso), { replaceUrl: true });
      }
    });
  }
}
