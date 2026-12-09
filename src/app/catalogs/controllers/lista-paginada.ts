import { signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { normalizeCourseError } from '../../shared/http/course-api.error';
import { Pagina } from '../models/pagina';
import { EsperaLimite, segundosDeEspera } from './espera-limite';

export type EstadoLista<T> =
  | { readonly kind: 'loading' }
  | { readonly kind: 'empty'; readonly busqueda: string }
  | { readonly kind: 'error'; readonly message: string }
  | { readonly kind: 'ready'; readonly items: readonly T[]; readonly total: number; readonly cargandoMas: boolean };

/**
 * Estado de una lista con búsqueda y paginación («Cargar más»).
 * Lo usan por igual las listas de clientes y de productos.
 */
export class ListaPaginada<T> {
  readonly estado = signal<EstadoLista<T>>({ kind: 'loading' });
  readonly espera = new EsperaLimite();

  private consulta = '';
  private paginaActual = 1;
  private suscripcion: Subscription | undefined;

  constructor(private readonly traer: (q: string, pagina: number) => Observable<Pagina<T>>) {}

  /** Primera página con la búsqueda indicada. Cancela cualquier carga anterior que siga en curso. */
  cargar(q = this.consulta): void {
    this.consulta = q.trim();
    this.paginaActual = 1;
    this.espera.detener();
    this.estado.set({ kind: 'loading' });
    this.suscripcion?.unsubscribe();
    this.suscripcion = this.traer(this.consulta, 1).subscribe({
      next: pagina =>
        this.estado.set(
          pagina.items.length
            ? { kind: 'ready', items: pagina.items, total: pagina.total, cargandoMas: false }
            : { kind: 'empty', busqueda: this.consulta },
        ),
      error: (error: unknown) => this.fallar(error),
    });
  }

  get hayMas(): boolean {
    const estado = this.estado();
    return estado.kind === 'ready' && estado.items.length < estado.total;
  }

  cargarMas(): void {
    const actual = this.estado();
    if (actual.kind !== 'ready' || actual.cargandoMas || !this.hayMas) {
      return;
    }
    this.estado.set({ ...actual, cargandoMas: true });
    this.suscripcion?.unsubscribe();
    this.suscripcion = this.traer(this.consulta, this.paginaActual + 1).subscribe({
      next: pagina => {
        this.paginaActual = pagina.pagina;
        this.estado.set({
          kind: 'ready',
          items: [...actual.items, ...pagina.items],
          total: pagina.total,
          cargandoMas: false,
        });
      },
      // Si falla «Cargar más» se conserva lo ya cargado y se puede volver a intentar.
      error: (error: unknown) => {
        this.estado.set({ ...actual, cargandoMas: false });
        this.avisarLimite(error);
      },
    });
  }

  destruir(): void {
    this.suscripcion?.unsubscribe();
    this.espera.detener();
  }

  private fallar(error: unknown): void {
    const normalizado = normalizeCourseError(error);
    this.estado.set({ kind: 'error', message: normalizado.message });
    this.avisarLimite(error);
  }

  private avisarLimite(error: unknown): void {
    const segundos = segundosDeEspera(normalizeCourseError(error));
    if (segundos) {
      this.espera.iniciar(segundos);
    }
  }
}
