import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { AlertController, NavController, ToastController } from '@ionic/angular';
import { Observable } from 'rxjs';
import { normalizeCourseError } from '../../shared/http/course-api.error';
import { Cliente } from '../models/cliente';
import { Producto } from '../models/producto';
import { ClientesService } from '../services/clientes.service';
import { ProductosService } from '../services/productos.service';
import { ListaPaginada } from './lista-paginada';

export type Segmento = 'clientes' | 'productos';

/** Estado y acciones de la pantalla principal de Catálogos (Clientes | Productos). */
@Injectable()
export class CatalogosController {
  private readonly clientes = inject(ClientesService);
  private readonly productos = inject(ProductosService);
  private readonly alertas = inject(AlertController);
  private readonly avisos = inject(ToastController);
  private readonly navegacion = inject(NavController);

  readonly segmento = signal<Segmento>('clientes');
  readonly busqueda = signal('');

  readonly listaClientes = new ListaPaginada<Cliente>((q, pagina) => this.clientes.listar({ q, pagina }));
  readonly listaProductos = new ListaPaginada<Producto>((q, pagina) => this.productos.listar({ q, pagina }));

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.listaClientes.destruir();
      this.listaProductos.destruir();
    });
  }

  /** Se llama cada vez que la pantalla aparece, para ver lo recién creado o editado. */
  entrar(): void {
    this.recargar();
  }

  cambiarSegmento(valor: string | number | undefined): void {
    if ((valor !== 'clientes' && valor !== 'productos') || valor === this.segmento()) {
      return;
    }
    this.segmento.set(valor);
    this.busqueda.set('');
    this.recargar();
  }

  buscar(texto: string | null | undefined): void {
    const q = (texto ?? '').trim();
    if (q === this.busqueda()) {
      return;
    }
    this.busqueda.set(q);
    this.recargar();
  }

  recargar(): void {
    if (this.segmento() === 'clientes') {
      this.listaClientes.cargar(this.busqueda());
    } else {
      this.listaProductos.cargar(this.busqueda());
    }
  }

  agregar(): void {
    const ruta = this.segmento() === 'clientes' ? '/catalogs/customers/new' : '/catalogs/products/new';
    void this.navegacion.navigateForward(ruta);
  }

  editarCliente(cliente: Cliente): void {
    void this.navegacion.navigateForward(['/catalogs/customers', cliente.id, 'edit']);
  }

  editarProducto(producto: Producto): void {
    void this.navegacion.navigateForward(['/catalogs/products', producto.id, 'edit']);
  }

  async confirmarEliminarCliente(cliente: Cliente): Promise<void> {
    await this.confirmarEliminar(
      `¿Eliminar a «${cliente.nombre}»?`,
      () => this.clientes.eliminar(cliente.id),
      'Cliente eliminado.',
      () => this.listaClientes.cargar(this.busqueda()),
    );
  }

  async confirmarEliminarProducto(producto: Producto): Promise<void> {
    await this.confirmarEliminar(
      `¿Eliminar «${producto.nombre}»?`,
      () => this.productos.eliminar(producto.id),
      'Producto eliminado.',
      () => this.listaProductos.cargar(this.busqueda()),
    );
  }

  private async confirmarEliminar(
    mensaje: string,
    eliminar: () => Observable<unknown>,
    exito: string,
    despues: () => void,
  ): Promise<void> {
    const alerta = await this.alertas.create({
      header: 'Confirmar eliminación',
      message: `${mensaje} Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            eliminar().subscribe({
              next: () => {
                void this.avisar(exito, 'success');
                despues();
              },
              error: (error: unknown) => void this.avisar(normalizeCourseError(error).message, 'danger'),
            });
          },
        },
      ],
    });
    await alerta.present();
  }

  private async avisar(mensaje: string, color: 'success' | 'danger'): Promise<void> {
    const aviso = await this.avisos.create({ message: mensaje, duration: 2500, color, position: 'bottom' });
    await aviso.present();
  }
}
