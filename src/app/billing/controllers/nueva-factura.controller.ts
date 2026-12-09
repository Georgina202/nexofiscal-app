import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, map, of, startWith, Subject, Subscription, switchMap } from 'rxjs';
import { CourseApiError, normalizeCourseError } from '../../shared/http/course-api.error';
import {
  Calculo, ClienteOpcion, esRncValido, EstadoFactura, FacturaEmitida, ItemFactura, LineaFactura,
  ProductoOpcion, TipoEcf,
} from '../models/factura';
import { CatalogoEmisionService } from '../services/catalogo-emision.service';
import { FacturasService } from '../services/facturas.service';
import { UbicacionService } from '../services/ubicacion.service';

export type Paso = 1 | 2 | 3;

export type Busqueda<T> =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; items: readonly T[] };

export type EstadoCalculo =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; calculo: Calculo };

export type EstadoEmision =
  | { kind: 'idle' }
  | { kind: 'locating' }
  | { kind: 'sending' }
  | { kind: 'error'; message: string; waitSeconds: number }
  | {
      kind: 'done';
      factura: FacturaEmitida;
      estado: EstadoFactura | null;
      consultando: boolean;
      errorEstado: string | null;
    };

const CANTIDAD_MAXIMA = 9_999;

@Injectable()
export class NuevaFacturaController {
  private readonly facturas = inject(FacturasService);
  private readonly catalogo = inject(CatalogoEmisionService);
  private readonly ubicacion = inject(UbicacionService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly textoClientes = new Subject<string>();
  private readonly textoProductos = new Subject<string>();
  private seguimiento: Subscription | null = null;
  private esperaLimite: ReturnType<typeof setTimeout> | null = null;
  /** Identificador de la factura en curso: evita duplicados si se reintenta la emisión. */
  private uid: string | null = null;

  // Estado del formulario
  readonly paso = signal<Paso>(1);
  readonly tipoEcf = signal<TipoEcf>('32');
  readonly cliente = signal<ClienteOpcion | null>(null);
  readonly lineas = signal<readonly LineaFactura[]>([]);
  readonly formaPago = signal(1);
  readonly mostrarErrores = signal(false);
  readonly sesionRequerida = signal(false);

  // Estado de las llamadas
  readonly clientes = signal<Busqueda<ClienteOpcion>>({ kind: 'loading' });
  readonly productos = signal<Busqueda<ProductoOpcion>>({ kind: 'loading' });
  readonly calculo = signal<EstadoCalculo>({ kind: 'idle' });
  readonly emision = signal<EstadoEmision>({ kind: 'idle' });

  // Validaciones por paso
  readonly errorPaso1 = computed(() => {
    const cliente = this.cliente();
    if (this.tipoEcf() !== '31') {
      return null;
    }
    if (!cliente) {
      return 'La factura de crédito fiscal (31) necesita un cliente con RNC.';
    }
    return esRncValido(cliente.rnc) ? null : 'Este cliente no tiene un RNC válido (9 u 11 dígitos). Elige otro o usa la factura de consumo (32).';
  });

  readonly errorPaso2 = computed(() => {
    const lineas = this.lineas();
    if (!lineas.length) {
      return 'Agrega al menos un producto.';
    }
    return lineas.every(linea => Number.isFinite(linea.cantidad) && linea.cantidad > 0)
      ? null
      : 'Cada producto debe tener una cantidad mayor que cero.';
  });

  /** Subtotal aproximado (sin ITBIS) mientras se arma la factura. El total oficial lo da la API en el paso 3. */
  readonly subtotalEstimado = computed(() =>
    this.lineas().reduce((suma, linea) => suma + linea.producto.precio * linea.cantidad, 0));

  readonly ocupado = computed(() => ['locating', 'sending'].includes(this.emision().kind));

  /** El botón Emitir se activa solo con un cálculo válido y sin esperas pendientes. */
  readonly puedeEmitir = computed(() => {
    const calculo = this.calculo();
    const emision = this.emision();
    return calculo.kind === 'ready' && calculo.calculo.valida_para_emitir && !this.ocupado()
      && !(emision.kind === 'error' && emision.waitSeconds > 0);
  });

  constructor() {
    this.textoClientes.pipe(
      debounceTime(300),
      startWith(''),
      switchMap(texto => this.catalogo.buscarClientes(texto).pipe(
        map((items): Busqueda<ClienteOpcion> => ({ kind: 'ready', items })),
        catchError(error => of(this.fallaBusqueda<ClienteOpcion>(error))),
        startWith<Busqueda<ClienteOpcion>>({ kind: 'loading' }),
      )),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(estado => this.clientes.set(estado));

    this.textoProductos.pipe(
      debounceTime(300),
      startWith(''),
      switchMap(texto => this.catalogo.buscarProductos(texto).pipe(
        map((items): Busqueda<ProductoOpcion> => ({ kind: 'ready', items })),
        catchError(error => of(this.fallaBusqueda<ProductoOpcion>(error))),
        startWith<Busqueda<ProductoOpcion>>({ kind: 'loading' }),
      )),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(estado => this.productos.set(estado));

    this.destroyRef.onDestroy(() => {
      this.seguimiento?.unsubscribe();
      if (this.esperaLimite) {
        clearTimeout(this.esperaLimite);
      }
    });
  }

  // Paso 1 · Comprobante y cliente

  elegirTipo(tipo: TipoEcf): void {
    this.tipoEcf.set(tipo);
    this.cambioEnBorrador();
  }

  buscarClientes(texto: string): void {
    this.textoClientes.next(texto);
  }

  elegirCliente(cliente: ClienteOpcion | null): void {
    this.cliente.set(cliente);
    this.cambioEnBorrador();
  }

  // Paso 2 · Productos y cantidades

  buscarProductos(texto: string): void {
    this.textoProductos.next(texto);
  }

  agregarProducto(producto: ProductoOpcion): void {
    const existente = this.lineas().find(linea => linea.producto.id === producto.id);
    if (existente) {
      this.fijarCantidad(producto.id, existente.cantidad + 1);
      return;
    }
    this.lineas.update(lineas => [...lineas, { producto, cantidad: 1 }]);
    this.cambioEnBorrador();
  }

  fijarCantidad(productoId: string, cantidad: number): void {
    const valor = Math.min(CANTIDAD_MAXIMA, Math.max(0, Math.floor(cantidad)));
    this.lineas.update(lineas => lineas.map(linea =>
      linea.producto.id === productoId ? { ...linea, cantidad: Number.isFinite(valor) ? valor : 0 } : linea));
    this.cambioEnBorrador();
  }

  quitarLinea(productoId: string): void {
    this.lineas.update(lineas => lineas.filter(linea => linea.producto.id !== productoId));
    this.cambioEnBorrador();
  }

  elegirFormaPago(codigo: number): void {
    this.formaPago.set(codigo);
    this.cambioEnBorrador();
  }

  // Navegación entre pasos

  siguiente(): void {
    const error = this.paso() === 1 ? this.errorPaso1() : this.errorPaso2();
    if (error) {
      this.mostrarErrores.set(true);
      return;
    }
    this.mostrarErrores.set(false);
    if (this.paso() === 1) {
      this.paso.set(2);
    } else if (this.paso() === 2) {
      this.paso.set(3);
      this.calcular();
    }
  }

  anterior(): void {
    if (this.ocupado()) {
      return;
    }
    this.mostrarErrores.set(false);
    this.paso.update(paso => (paso > 1 ? paso - 1 : paso) as Paso);
  }

  // Paso 3 · ITBIS, total y emisión

  calcular(): void {
    this.calculo.set({ kind: 'loading' });
    this.facturas.calcular({
      tipo_ecf: this.tipoEcf(),
      cliente_id: this.cliente()?.id,
      items: this.items(),
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: calculo => this.calculo.set({ kind: 'ready', calculo }),
      error: (error: unknown) => {
        const apiError = this.revisarSesion(error);
        this.calculo.set({ kind: 'error', message: apiError.message });
      },
    });
  }

  async emitir(): Promise<void> {
    if (!this.puedeEmitir()) {
      return;
    }

    this.emision.set({ kind: 'locating' });
    let coordenadas;
    try {
      coordenadas = await this.ubicacion.obtener();
    } catch (error) {
      this.emision.set({ kind: 'error', message: (error as Error).message, waitSeconds: 0 });
      return;
    }

    this.uid ??= crypto.randomUUID();
    this.emision.set({ kind: 'sending' });
    this.facturas.emitir({
      tipo_ecf: this.tipoEcf(),
      cliente_id: this.cliente()?.id,
      items: this.items(),
      latitud: coordenadas.latitud,
      longitud: coordenadas.longitud,
      tipo_pago: 1,
      forma_pago: this.formaPago(),
      uid: this.uid,
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: factura => this.emitida(factura),
      error: (error: unknown) => {
        const apiError = this.revisarSesion(error);
        const waitSeconds = apiError.status === 429 ? Math.max(1, apiError.retryAfterSeconds) : 0;
        this.emision.set({ kind: 'error', message: apiError.message, waitSeconds });
        if (waitSeconds) {
          this.liberarDespuesDe(waitSeconds);
        }
      },
    });
  }

  consultarEstadoDeNuevo(): void {
    const emision = this.emision();
    if (emision.kind === 'done') {
      this.seguirEstado(emision.factura);
    }
  }

  nuevaFactura(): void {
    this.seguimiento?.unsubscribe();
    this.paso.set(1);
    this.tipoEcf.set('32');
    this.cliente.set(null);
    this.lineas.set([]);
    this.formaPago.set(1);
    this.mostrarErrores.set(false);
    this.calculo.set({ kind: 'idle' });
    this.emision.set({ kind: 'idle' });
    this.uid = null;
  }

  // Internos

  private items(): ItemFactura[] {
    return this.lineas().map(linea => ({ producto_id: linea.producto.id, cantidad: linea.cantidad }));
  }

  /** Cualquier cambio en la factura invalida el cálculo y el identificador anterior. */
  private cambioEnBorrador(): void {
    this.uid = null;
    this.calculo.set({ kind: 'idle' });
    if (this.emision().kind === 'error') {
      this.emision.set({ kind: 'idle' });
    }
  }

  private emitida(factura: FacturaEmitida): void {
    this.uid = null;
    const esFinal = factura.estado_dgii !== 'enviado';
    this.emision.set({ kind: 'done', factura, estado: null, consultando: !esFinal, errorEstado: null });
    if (!esFinal) {
      this.seguirEstado(factura);
    }
  }

  private seguirEstado(factura: FacturaEmitida): void {
    this.seguimiento?.unsubscribe();
    this.actualizarEmitida({ consultando: true, errorEstado: null });
    this.seguimiento = this.facturas.seguirEstado(factura.id).subscribe({
      next: estado => this.actualizarEmitida({ estado, consultando: !estado.es_final }),
      error: (error: unknown) => this.actualizarEmitida({
        consultando: false,
        errorEstado: this.revisarSesion(error).message,
      }),
      complete: () => this.actualizarEmitida({ consultando: false }),
    });
  }

  private actualizarEmitida(cambios: Partial<Extract<EstadoEmision, { kind: 'done' }>>): void {
    this.emision.update(emision => (emision.kind === 'done' ? { ...emision, ...cambios } : emision));
  }

  private liberarDespuesDe(segundos: number): void {
    if (this.esperaLimite) {
      clearTimeout(this.esperaLimite);
    }
    this.esperaLimite = setTimeout(() => {
      this.emision.update(emision => (emision.kind === 'error' ? { ...emision, waitSeconds: 0 } : emision));
    }, segundos * 1000);
  }

  private fallaBusqueda<T>(error: unknown): Busqueda<T> {
    return { kind: 'error', message: this.revisarSesion(error).message };
  }

  private revisarSesion(error: unknown): CourseApiError {
    const apiError = normalizeCourseError(error);
    if (apiError.status === 401) {
      this.sesionRequerida.set(true);
    }
    return apiError;
  }
}
