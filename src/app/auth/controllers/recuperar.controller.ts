import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { SessionStore } from '../services/session.store';
import { CORREO, MATRICULA } from './validadores';
import { EstadoEnvio } from './envio';

@Injectable()
export class RecuperarController {
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionStore);

  readonly envio = new EstadoEnvio(inject(DestroyRef));
  readonly claveTemporal = signal<string | null>(null);
  readonly form = inject(FormBuilder).nonNullable.group({
    matricula: [this.session.matricula() ?? '', MATRICULA],
    correo: ['', CORREO],
  });

  recuperar(): void {
    this.claveTemporal.set(null);
    this.envio.enviar(this.form, () => {
      const { matricula, correo } = this.form.getRawValue();
      this.session.guardarMatricula(matricula.trim());
      return this.auth.recuperarClave(correo.trim());
    }, clave => this.claveTemporal.set(clave));
  }
}
