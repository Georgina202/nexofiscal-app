import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CourseApiService } from '../../shared/http/course-api.service';
import { OpcionesListado, Pagina } from '../models/pagina';
import { Producto, ProductoNuevo } from '../models/producto';

interface RespuestaProductos {
  readonly total: number;
  readonly pagina: number;
  readonly por_pagina: number;
  readonly productos: Producto[];
}

interface RespuestaMensaje {
  readonly mensaje?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly api = inject(CourseApiService);

  /** `GET /productos?q=&pagina=&por_pagina=` (busca en nombre, código o descripción). */
  listar(opciones: OpcionesListado = {}): Observable<Pagina<Producto>> {
    const params: Record<string, string | number> = {
      pagina: opciones.pagina ?? 1,
      por_pagina: opciones.porPagina ?? 20,
    };
    if (opciones.q) {
      params['q'] = opciones.q;
    }
    return this.api.request<RespuestaProductos>('GET', '/productos', { params }).pipe(
      map(respuesta => ({
        items: respuesta.productos,
        total: respuesta.total,
        pagina: respuesta.pagina,
        porPagina: respuesta.por_pagina,
      })),
    );
  }

  /** `GET /productos/{id}`. El Swagger no detalla la forma de la respuesta: se acepta `{ producto }` o el producto directo. */
  obtener(id: string): Observable<Producto> {
    return this.api
      .request<{ producto?: Producto } & Partial<Producto>>('GET', `/productos/${id}`)
      .pipe(map(respuesta => (respuesta.producto ?? respuesta) as Producto));
  }

  crear(producto: ProductoNuevo): Observable<Producto> {
    return this.api
      .request<{ producto: Producto }>('POST', '/productos', { body: producto })
      .pipe(map(respuesta => respuesta.producto));
  }

  /** `PUT /productos/{id}`: solo cambia los campos enviados. */
  actualizar(id: string, producto: Partial<ProductoNuevo>): Observable<RespuestaMensaje> {
    return this.api.request<RespuestaMensaje>('PUT', `/productos/${id}`, { body: producto });
  }

  eliminar(id: string): Observable<RespuestaMensaje> {
    return this.api.request<RespuestaMensaje>('DELETE', `/productos/${id}`);
  }
}
