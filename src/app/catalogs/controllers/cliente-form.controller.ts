import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { NavController, ToastController } from '@ionic/angular';
import { Observable, Subscription } from 'rxjs';
import { normalizeCourseError } from '../../shared/http/course-api.error';
import { Cliente, ClienteNuevo } from '../models/cliente';
import { ClientesService } from '../services/clientes.service';
import { EsperaLimite, segundosDeEspera } from './espera-limite';
import { mensajeDeError, sinVacios } from './formularios';

type CampoConError = 'nombre' | 'rnc' | 'correo';

const MENSAJES: Readonly<Record<CampoConError, Readonly<Record<string, string>>>> = {
  nombre: { required: 'Escribe el nombre o la razón social.', maxlength: 'Usa 150 caracteres o menos.' },
  rnc: { pattern: 'Escribe un RNC de 9 u 11 dígitos, sin guiones.' },
  correo: { email: 'Escribe un correo válido, por ejemplo nombre@correo.com.' },
};

/** Formulario de crear y editar cliente, con consulta de RNC en la DGII. */
@Injectable()
export class ClienteFormController {
  private readonly service = inject(ClientesService);
  private readonly navegacion = inject(NavController);
  private readonly avisos = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = inject(NonNullableFormBuilder).group({
    nombre: ['', [Validators.required, Validators.maxLength(150)]],
    rnc: ['', [Validators.pattern(/^(\d{9}|\d{11})$/)]],
    nombre_comercial: [''],
    telefono: [''],
    correo: ['', [Validators.email]],
    direccion: [''],
    notas: [''],
  });

  /** `null` al crear; el id del cliente al editar. */
  readonly id = signal<string | null>(null);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly consultandoRnc = signal(false);
  readonly errorCarga = signal<string | null>(null);
  readonly errorGuardar = signal<string | null>(null);
  readonly resultadoRnc = signal<{ readonly ok: boolean; readonly texto: string } | null>(null);
  readonly esperaGuardar = new EsperaLimite();
  readonly esperaRnc = new EsperaLimite();

  private suscripcion: Subscription | undefined;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.suscripcion?.unsubscribe();
      this.esperaGuardar.detener();
      this.esperaRnc.detener();
    });
  }

  get titulo(): string {
    return this.id() ? 'Editar cliente' : 'Nuevo cliente';
  }

  /** Prepara el formulario: vacío para un cliente nuevo, o con los datos del cliente indicado. */
  iniciar(id: string | null): void {
    this.id.set(id);
    this.errorCarga.set(null);
    this.errorGuardar.set(null);
    this.resultadoRnc.set(null);
    this.form.reset();
    if (!id) {
      return;
    }
    this.cargando.set(true);
    this.suscripcion?.unsubscribe();
    this.suscripcion = this.service.obtener(id).subscribe({
      next: cliente => {
        this.rellenar(cliente);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.errorCarga.set(normalizeCourseError(error).message);
        this.cargando.set(false);
      },
    });
  }

  errorDe(campo: CampoConError): string | null {
    return mensajeDeError(this.form.controls[campo], MENSAJES[campo]);
  }

  /** Consulta el RNC en la DGII y completa el nombre y el nombre comercial. */
  consultarRnc(): void {
    const control = this.form.controls.rnc;
    const rnc = control.value.trim();
    this.resultadoRnc.set(null);
    if (!rnc || control.invalid) {
      control.markAsTouched();
      if (!rnc) {
        this.resultadoRnc.set({ ok: false, texto: 'Escribe el RNC que quieres consultar.' });
      }
      return;
    }
    this.consultandoRnc.set(true);
    this.service.consultarRnc(rnc).subscribe({
      next: contribuyente => {
        this.form.patchValue({
          nombre: contribuyente.nombre,
          nombre_comercial: contribuyente.nombre_comercial ?? '',
        });
        const estado = contribuyente.estado ? ` Estado en la DGII: ${contribuyente.estado}.` : '';
        this.resultadoRnc.set({ ok: true, texto: `Contribuyente encontrado.${estado}` });
        this.consultandoRnc.set(false);
      },
      error: (error: unknown) => {
        const normalizado = normalizeCourseError(error);
        this.resultadoRnc.set({ ok: false, texto: normalizado.message });
        if (segundosDeEspera(normalizado) > 0) {
          this.esperaRnc.iniciar(segundosDeEspera(normalizado));
        }
        this.consultandoRnc.set(false);
      },
    });
  }

  guardar(): void {
    if (this.guardando() || this.esperaGuardar.segundos() > 0) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const cuerpo = sinVacios(this.form.getRawValue()) as ClienteNuevo;
    const id = this.id();
    this.errorGuardar.set(null);
    this.guardando.set(true);
    const peticion: Observable<unknown> = id ? this.service.actualizar(id, cuerpo) : this.service.crear(cuerpo);
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        void this.avisar(id ? 'Cliente actualizado.' : 'Cliente creado.');
        void this.navegacion.navigateBack('/catalogs');
      },
      error: (error: unknown) => {
        const normalizado = normalizeCourseError(error);
        this.errorGuardar.set(normalizado.message);
        if (segundosDeEspera(normalizado) > 0) {
          this.esperaGuardar.iniciar(segundosDeEspera(normalizado));
        }
        this.guardando.set(false);
      },
    });
  }

  private rellenar(cliente: Cliente): void {
    this.form.patchValue({
      nombre: cliente.nombre ?? '',
      rnc: cliente.rnc ?? '',
      nombre_comercial: cliente.nombre_comercial ?? '',
      telefono: cliente.telefono ?? '',
      correo: cliente.correo ?? '',
      direccion: cliente.direccion ?? '',
      notas: cliente.notas ?? '',
    });
  }

  private async avisar(mensaje: string): Promise<void> {
    const aviso = await this.avisos.create({ message: mensaje, duration: 2500, color: 'success' });
    await aviso.present();
  }
}
