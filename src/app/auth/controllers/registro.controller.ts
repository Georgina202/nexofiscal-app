import { DestroyRef, inject, Injectable } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { SessionStore } from '../services/session.store';
import { CLAVE_NUEVA, CORREO, igualA, MATRICULA } from './validadores';
import { EstadoEnvio } from './envio';

@Injectable()
export class RegistroController {
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);

  readonly envio = new EstadoEnvio(inject(DestroyRef));
  readonly form = inject(FormBuilder).nonNullable.group({
    matricula: [this.session.matricula() ?? '', MATRICULA],
    nombre: ['', [Validators.required, Validators.maxLength(60)]],
    apellido: ['', [Validators.required, Validators.maxLength(60)]],
    correo: ['', CORREO],
    clave: ['', CLAVE_NUEVA],
    confirmar: ['', [Validators.required, igualA('clave')]],
  });

  constructor() {
    this.form.controls.clave.valueChanges.subscribe(() => this.form.controls.confirmar.updateValueAndValidity());
  }

  registrar(): void {
    this.envio.enviar(this.form, () => {
      const { matricula, nombre, apellido, correo, clave } = this.form.getRawValue();
      this.session.guardarMatricula(matricula.trim());
      return this.auth.registrar({ nombre: nombre.trim(), apellido: apellido.trim(), correo: correo.trim(), clave });
    }, async mensaje => {
      const correo = this.form.controls.correo.value.trim();
      this.form.reset({ matricula: this.session.matricula() ?? '' });
      const aviso = await this.toast.create({ message: `${mensaje}. Ya puedes iniciar sesión.`, color: 'success', duration: 2500 });
      await aviso.present();
      void this.router.navigate(['/auth/login'], { queryParams: { correo }, replaceUrl: true });
    });
  }
}
