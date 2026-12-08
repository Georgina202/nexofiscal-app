import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { CORREO } from './validadores';
import { EstadoEnvio } from './envio';

@Injectable()
export class RecuperarController {
  private readonly auth = inject(AuthService);

  readonly envio = new EstadoEnvio(inject(DestroyRef));
  readonly claveTemporal = signal<string | null>(null);
  readonly form = inject(FormBuilder).nonNullable.group({
    correo: ['', CORREO],
  });

  recuperar(): void {
    this.claveTemporal.set(null);
    this.envio.enviar(this.form, () => {
      return this.auth.recuperarClave(this.form.getRawValue().correo.trim());
    }, clave => this.claveTemporal.set(clave));
  }
}
