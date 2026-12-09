import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { FormControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { NavController, ToastController } from '@ionic/angular';
import { Observable, Subscription } from 'rxjs';
import { normalizeCourseError } from '../../shared/http/course-api.error';
import { ItemCatalogo } from '../models/pagina';
import {
  BienServicio,
  Producto,
  ProductoNuevo,
  TasaItbis,
  UNIDAD_MEDIDA_POR_DEFECTO,
} from '../models/producto';
import { CatalogosService } from '../services/catalogos.service';
import { ProductosService } from '../services/productos.service';
import { EsperaLimite, segundosDeEspera } from './espera-limite';
import { mensajeDeError, sinVacios } from './formularios';

type CampoConError = 'nombre' | 'precio';

const MENSAJES: Readonly<Record<CampoConError, Readonly<Record<string, string>>>> = {
  nombre: { required: 'Escribe el nombre del producto.', maxlength: 'Usa 80 caracteres o menos.' },
  precio: { required: 'Escribe el precio sin ITBIS.', min: 'El precio debe ser mayor que cero.' },
};

/** Se usa mientras no cargan las unidades de medida del API, o si esa llamada falla. */
const UNIDAD_POR_DEFECTO: ItemCatalogo = { codigo: String(UNIDAD_MEDIDA_POR_DEFECTO), nombre: 'Unidad por defecto' };

/** Formulario de crear y editar producto o servicio. */
@Injectable()
export class ProductoFormController {
  private readonly service = inject(ProductosService);
  private readonly catalogos = inject(CatalogosService);
  private readonly navegacion = inject(NavController);
  private readonly avisos = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = inject(NonNullableFormBuilder).group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    precio: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    codigo: [''],
    descripcion: [''],
    categoria: [''],
    tasa_itbis: [18 as TasaItbis],
    bien_servicio: [1 as BienServicio],
    unidad_medida: [UNIDAD_MEDIDA_POR_DEFECTO],
    activo: [true],
  });

  readonly id = signal<string | null>(null);
  readonly unidades = signal<readonly ItemCatalogo[]>([UNIDAD_POR_DEFECTO]);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorCarga = signal<string | null>(null);
  readonly errorGuardar = signal<string | null>(null);
  readonly espera = new EsperaLimite();

  private suscripcion: Subscription | undefined;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.suscripcion?.unsubscribe();
      this.espera.detener();
    });
  }

  get titulo(): string {
    return this.id() ? 'Editar producto' : 'Nuevo producto';
  }

  iniciar(id: string | null): void {
    this.id.set(id);
    this.errorCarga.set(null);
    this.errorGuardar.set(null);
    this.form.reset();
    this.cargarUnidades();
    if (!id) {
      return;
    }
    this.cargando.set(true);
    this.suscripcion?.unsubscribe();
    this.suscripcion = this.service.obtener(id).subscribe({
      next: producto => {
        this.rellenar(producto);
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

  guardar(): void {
    if (this.guardando() || this.espera.segundos() > 0) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valores = this.form.getRawValue();
    const cuerpo = sinVacios({ ...valores, precio: Number(valores.precio) }) as unknown as ProductoNuevo;
    const id = this.id();
    this.errorGuardar.set(null);
    this.guardando.set(true);
    const peticion: Observable<unknown> = id ? this.service.actualizar(id, cuerpo) : this.service.crear(cuerpo);
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        void this.avisar(id ? 'Producto actualizado.' : 'Producto creado.');
        void this.navegacion.navigateBack('/catalogs');
      },
      error: (error: unknown) => {
        const normalizado = normalizeCourseError(error);
        this.errorGuardar.set(normalizado.message);
        if (segundosDeEspera(normalizado) > 0) {
          this.espera.iniciar(segundosDeEspera(normalizado));
        }
        this.guardando.set(false);
      },
    });
  }

  private cargarUnidades(): void {
    this.catalogos.unidadesMedida().subscribe({
      next: unidades => this.unidades.set(unidades.length ? unidades : [UNIDAD_POR_DEFECTO]),
      // Si falla, el formulario sigue funcionando con la unidad por defecto del API.
      error: () => this.unidades.set([UNIDAD_POR_DEFECTO]),
    });
  }

  private rellenar(producto: Producto): void {
    this.form.patchValue({
      nombre: producto.nombre ?? '',
      precio: producto.precio ?? null,
      codigo: producto.codigo ?? '',
      descripcion: producto.descripcion ?? '',
      categoria: producto.categoria ?? '',
      tasa_itbis: producto.tasa_itbis ?? 18,
      bien_servicio: producto.bien_servicio ?? 1,
      unidad_medida: producto.unidad_medida ?? UNIDAD_MEDIDA_POR_DEFECTO,
      activo: producto.activo ?? true,
    });
  }

  private async avisar(mensaje: string): Promise<void> {
    const aviso = await this.avisos.create({ message: mensaje, duration: 2500, color: 'success' });
    await aviso.present();
  }
}
