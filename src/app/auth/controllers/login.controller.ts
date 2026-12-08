import { DestroyRef, inject, Injectable } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SessionStore } from '../services/session.store';
import { CORREO, MATRICULA } from './validadores';
import { EstadoEnvio } from './envio';

@Injectable()
export class LoginController {
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);

  readonly envio = new EstadoEnvio(inject(DestroyRef));
  readonly form = inject(FormBuilder).nonNullable.group({
    matricula: [this.session.matricula() ?? '', MATRICULA],
    correo: ['', CORREO],
    clave: ['', Validators.required],
  });

  /** Ionic reutiliza la página: al volver a mostrarla se limpia y se rellena lo conocido. */
  preparar(correo: string | null): void {
    this.form.reset({ matricula: this.session.matricula() ?? '', correo: correo ?? this.form.controls.correo.value, clave: '' });
    this.envio.error.set(null);
  }

  iniciarSesion(): void {
    this.envio.enviar(this.form, () => {
      const { matricula, correo, clave } = this.form.getRawValue();
      this.session.guardarMatricula(matricula.trim());
      return this.auth.iniciarSesion(correo.trim(), clave);
    }, sesion => {
      void this.router.navigateByUrl(sesion.debeCambiarClave ? '/auth/change-password' : '/dashboard', { replaceUrl: true });
    });
  }
}
