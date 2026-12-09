import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { COURSE_CREDENTIALS } from '../../shared/http/course-api.config';
import { EstadoDgii, Factura } from '../models/invoice.model';
import { Cooldown } from '../services/cooldown';
import { USE_MOCK } from '../services/invoice.mock';
import { InvoiceService } from '../services/invoice.service';
import { hasLocation, normalizeText, toUiError } from '../services/invoice.util';

export type InvoicesStatus = 'loading' | 'session' | 'error' | 'ready';

const PAGE_SIZE = 20;

/**
 * Controlador de la lista (C de MVC): estados de carga, sesión, error y datos,
 * con paginación, búsqueda y filtro por estado. Se provee en el componente.
 */
@Injectable()
export class InvoicesController {
  private readonly service = inject(InvoiceService);
  private readonly credentials = inject(COURSE_CREDENTIALS);
  readonly cooldown = new Cooldown(inject(DestroyRef));

  readonly status = signal<InvoicesStatus>('loading');
  readonly invoices = signal<Factura[]>([]);
  readonly total = signal(0);
  readonly page = signal(1);
  readonly loadingMore = signal(false);
  readonly errorMessage = signal('');
  readonly selectedId = signal<string | null>(null);

  readonly search = signal('');
  readonly estado = signal<'' | EstadoDgii>('');

  readonly filtered = computed(() => {
    const query = normalizeText(this.search().trim());
    const estado = this.estado();
    return this.invoices().filter((f) => {
      if (estado && f.estado_dgii !== estado) return false;
      if (!query) return true;
      const text = `${f.ncf} ${f.receptor?.razon_social ?? ''} ${f.receptor?.rnc ?? ''} ${f.tipo_nombre} ${f.fecha_emision}`;
      return normalizeText(text).includes(query);
    });
  });
  readonly withLocation = computed(() => this.filtered().filter(hasLocation));
  readonly hasMore = computed(() => this.invoices().length < this.total());

  /** Carga la primera página (reset) o la siguiente (reset = false). */
  async load(reset = true): Promise<void> {
    if (!USE_MOCK && !this.credentials.sessionToken) {
      this.status.set('session');
      return;
    }
    if (this.cooldown.remaining() > 0 || this.loadingMore()) return; // respeta la espera del HTTP 429

    this.errorMessage.set('');
    if (reset) {
      this.status.set('loading');
      this.selectedId.set(null);
    } else {
      this.loadingMore.set(true);
    }

    const nextPage = reset ? 1 : this.page() + 1;
    try {
      const res = await this.service.list(nextPage, PAGE_SIZE);
      this.invoices.set(reset ? res.facturas : [...this.invoices(), ...res.facturas]);
      this.total.set(res.total);
      this.page.set(res.pagina ?? nextPage);
      this.status.set('ready');
    } catch (e) {
      const err = toUiError(e, 'No se pudieron cargar las facturas.');
      if (err.status === 401) {
        this.status.set('session');
      } else {
        this.errorMessage.set(err.message);
        if (err.retryAfter > 0) this.cooldown.start(err.retryAfter);
        this.status.set(this.invoices().length ? 'ready' : 'error');
      }
    } finally {
      this.loadingMore.set(false);
    }
  }

  select(id: string): void {
    this.selectedId.set(this.selectedId() === id ? null : id);
  }
}
