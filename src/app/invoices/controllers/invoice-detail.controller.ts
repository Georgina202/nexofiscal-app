import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { FileViewer } from '@capacitor/file-viewer';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { firstValueFrom } from 'rxjs';
import { FacturasService } from '../../billing/services/facturas.service';
import { COURSE_CREDENTIALS } from '../../shared/http/course-api.config';
import { Adjunto, CategoriaAdjunto, CompartirResponse, Factura, MAX_ADJUNTOS } from '../models/invoice.model';
import { Cooldown } from '../services/cooldown';
import { USE_MOCK } from '../services/invoice.mock';
import { InvoiceService } from '../services/invoice.service';
import { hasLocation, imageToBase64, toUiError } from '../services/invoice.util';

export type DetailStatus = 'loading' | 'session' | 'error' | 'ready';
export type DetailBusy = 'refresh' | 'pdf' | 'share' | 'upload' | 'delete' | null;

/**
 * Controlador del detalle: carga la factura, abre el PDF, la comparte (WhatsApp o enlace)
 * y gestiona las evidencias (fotos y firma). Se provee en el componente.
 */
@Injectable()
export class InvoiceDetailController {
  private readonly service = inject(InvoiceService);
  private readonly facturas = inject(FacturasService);
  private readonly credentials = inject(COURSE_CREDENTIALS);
  readonly cooldown = new Cooldown(inject(DestroyRef));
  private id = '';

  readonly status = signal<DetailStatus>('loading');
  readonly factura = signal<Factura | null>(null);
  readonly errorMessage = signal('');
  readonly notice = signal('');
  readonly busy = signal<DetailBusy>(null);
  readonly shareInfo = signal<CompartirResponse | null>(null);
  readonly showSignature = signal(false);
  readonly pendingDelete = signal<string | null>(null);

  readonly adjuntos = computed<Adjunto[]>(() => this.factura()?.adjuntos ?? []);
  readonly canAttach = computed(() => this.adjuntos().length < MAX_ADJUNTOS);
  readonly mapInvoices = computed(() => {
    const f = this.factura();
    return f && hasLocation(f) ? [f] : [];
  });

  async load(id: string = this.id): Promise<void> {
    this.id = id;
    if (!USE_MOCK && !this.credentials.sessionToken) {
      this.status.set('session');
      return;
    }
    if (this.cooldown.remaining() > 0) return;

    this.errorMessage.set('');
    if (!this.factura()) this.status.set('loading');
    else this.busy.set('refresh');
    try {
      this.factura.set(await this.service.get(id));
      this.status.set('ready');
    } catch (e) {
      this.fail(e, 'No se pudo cargar la factura.');
    } finally {
      if (this.busy() === 'refresh') this.busy.set(null);
    }
  }

  async consultarEstado(): Promise<void> {
    const factura = this.factura();
    if (!factura || USE_MOCK || this.begin('refresh')) return;

    try {
      const estado = await firstValueFrom(this.facturas.consultarEstado(factura.id));
      this.factura.update(actual => actual?.id === factura.id ? {
        ...actual,
        estado_dgii: estado.estado_dgii,
        mensaje_dgii: estado.mensaje_dgii,
      } : actual);
      this.notice.set(estado.sugerencia || 'Estado consultado.');
    } catch (error) {
      this.fail(error, 'No se pudo consultar el estado en la DGII.');
    } finally {
      this.busy.set(null);
    }
  }

  /** Descarga el PDF con la sesión y lo abre en el visor del dispositivo. */
  async openPdf(): Promise<void> {
    const f = this.factura();
    if (!f || this.begin('pdf')) return;

    let preview: Window | null = null;
    try {
      if (USE_MOCK) {
        throw new Error('La factura de ejemplo no tiene un PDF disponible.');
      }

      const native = Capacitor.isNativePlatform();
      if (!native) {
        preview = window.open('about:blank', '_blank');
        if (!preview) throw new Error('Permite las ventanas emergentes para abrir el PDF.');
        preview.opener = null;
      }

      const pdf = await this.service.pdf(f.id);
      if (native) {
        const data = await this.encodePdf(pdf);
        const path = `facturas/${crypto.randomUUID()}.pdf`;
        const { uri } = await Filesystem.writeFile({ directory: Directory.Cache, path, data, recursive: true });
        try {
          await FileViewer.openDocumentFromLocalPath({ path: uri });
        } catch (error) {
          await Filesystem.deleteFile({ directory: Directory.Cache, path }).catch(() => undefined);
          throw error;
        }
      } else if (preview && !preview.closed) {
        const url = URL.createObjectURL(pdf);
        preview.location.replace(url);
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      }
    } catch (e) {
      preview?.close();
      this.fail(e, 'No se pudo abrir el PDF.');
    } finally {
      this.busy.set(null);
    }
  }

  private encodePdf(pdf: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result.slice(reader.result.indexOf(',') + 1));
        } else {
          reject(new Error('No se pudo leer el PDF.'));
        }
      };
      reader.onerror = () => reject(new Error('No se pudo leer el PDF.'));
      reader.readAsDataURL(pdf);
    });
  }

  /** POST /facturas/{id}/compartir: crea el enlace (24 h) y lo deja listo para copiar o enviar por WhatsApp. */
  async createLink(): Promise<void> {
    const f = this.factura();
    if (!f || this.begin('share')) return;
    try {
      this.shareInfo.set(await this.service.share(f.id, 24));
    } catch (e) {
      this.fail(e, 'No se pudo crear el enlace para compartir.');
    } finally {
      this.busy.set(null);
    }
  }

  async copyLink(): Promise<void> {
    const info = this.shareInfo();
    if (!info) return;
    try {
      await navigator.clipboard.writeText(info.url);
      this.notice.set('Enlace copiado.');
    } catch {
      this.notice.set('No se pudo copiar automáticamente. Mantén presionado el enlace para copiarlo.');
    }
  }

  async openWhatsapp(): Promise<void> {
    const info = this.shareInfo();
    if (!info) return;
    try {
      await Browser.open({ url: info.whatsapp_url });
    } catch (e) {
      this.fail(e, 'No se pudo abrir WhatsApp.');
    }
  }

  /** Adjunta una foto o recibo (se reduce a 1600 px antes de enviar). */
  async addImage(file: File, categoria: CategoriaAdjunto, descripcion: string): Promise<void> {
    await this.upload(() => imageToBase64(file), categoria, descripcion, 'Foto adjuntada.');
  }

  /** Adjunta la firma dibujada en pantalla (PNG en base64). */
  async addSignature(base64: string): Promise<void> {
    await this.upload(async () => base64, 'firma', 'Firma del cliente', 'Firma guardada.');
    this.showSignature.set(false);
  }

  toggleSignature(): void {
    this.showSignature.update((v) => !v);
  }

  /** Eliminar pide confirmación en dos pasos: primero marca el adjunto, luego borra. */
  async removeAttachment(a: Adjunto): Promise<void> {
    const f = this.factura();
    if (!f) return;
    if (this.pendingDelete() !== a.id) {
      this.pendingDelete.set(a.id);
      return;
    }
    if (this.begin('delete')) return;
    try {
      await this.service.deleteAttachment(f.id, a.id);
      this.factura.update((cur) => (cur ? { ...cur, adjuntos: (cur.adjuntos ?? []).filter((x) => x.id !== a.id) } : cur));
      this.notice.set('Adjunto eliminado.');
    } catch (e) {
      this.fail(e, 'No se pudo eliminar el adjunto.');
    } finally {
      this.pendingDelete.set(null);
      this.busy.set(null);
    }
  }

  cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  private async upload(
    getBase64: () => Promise<string>,
    categoria: CategoriaAdjunto,
    descripcion: string,
    okMessage: string,
  ): Promise<void> {
    const f = this.factura();
    if (!f) return;
    if (!this.canAttach()) {
      this.errorMessage.set(`Esta factura ya tiene ${MAX_ADJUNTOS} adjuntos. Elimina uno para agregar otro.`);
      return;
    }
    if (this.begin('upload')) return;
    try {
      const imagen_base64 = await getBase64();
      const adjunto = await this.service.addAttachment(f.id, {
        imagen_base64,
        categoria,
        descripcion: descripcion || undefined,
      });
      this.factura.update((cur) => (cur ? { ...cur, adjuntos: [...(cur.adjuntos ?? []), adjunto] } : cur));
      this.notice.set(okMessage);
    } catch (e) {
      this.fail(e, 'No se pudo guardar el adjunto.');
    } finally {
      this.busy.set(null);
    }
  }

  /** Marca una acción como en curso. Devuelve true si no se puede iniciar (otra en curso o espera de 429). */
  private begin(action: Exclude<DetailBusy, null>): boolean {
    if (this.busy() || this.cooldown.remaining() > 0) return true;
    this.busy.set(action);
    this.errorMessage.set('');
    this.notice.set('');
    return false;
  }

  private fail(e: unknown, fallback: string): void {
    const err = toUiError(e, fallback);
    if (err.status === 401) {
      this.status.set('session');
      return;
    }
    this.errorMessage.set(err.message);
    if (err.retryAfter > 0) this.cooldown.start(err.retryAfter);
    if (!this.factura()) this.status.set('error');
  }
}
