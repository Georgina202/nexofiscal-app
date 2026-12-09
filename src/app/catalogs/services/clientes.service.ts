import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CourseApiService } from '../../shared/http/course-api.service';
import { Cliente, ClienteNuevo, Contribuyente } from '../models/cliente';
import { OpcionesListado, Pagina } from '../models/pagina';

interface RespuestaClientes {
  readonly total: number;
  readonly pagina: number;
  readonly por_pagina: number;
  readonly clientes: Cliente[];
}

interface RespuestaMensaje {
  readonly mensaje?: string;
}

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private readonly api = inject(CourseApiService);

  /** `GET /clientes?q=&pagina=&por_pagina=` (busca en nombre, nombre comercial, RNC o correo). */
  listar(opciones: OpcionesListado = {}): Observable<Pagina<Cliente>> {
    const params: Record<string, string | number> = {
      pagina: opciones.pagina ?? 1,
      por_pagina: opciones.porPagina ?? 20,
    };
    if (opciones.q) {
      params['q'] = opciones.q;
    }
    return this.api.request<RespuestaClientes>('GET', '/clientes', { params }).pipe(
      map(respuesta => ({
        items: respuesta.clientes,
        total: respuesta.total,
        pagina: respuesta.pagina,
        porPagina: respuesta.por_pagina,
      })),
    );
  }

  /** `GET /clientes/{id}`. El Swagger no detalla la forma de la respuesta: se acepta `{ cliente }` o el cliente directo. */
  obtener(id: string): Observable<Cliente> {
    return this.api
      .request<{ cliente?: Cliente } & Partial<Cliente>>('GET', `/clientes/${id}`)
      .pipe(map(respuesta => (respuesta.cliente ?? respuesta) as Cliente));
  }

  crear(cliente: ClienteNuevo): Observable<Cliente> {
    return this.api
      .request<{ cliente: Cliente }>('POST', '/clientes', { body: cliente })
      .pipe(map(respuesta => respuesta.cliente));
  }

  /** `PUT /clientes/{id}`: solo cambia los campos enviados. */
  actualizar(id: string, cliente: Partial<ClienteNuevo>): Observable<RespuestaMensaje> {
    return this.api.request<RespuestaMensaje>('PUT', `/clientes/${id}`, { body: cliente });
  }

  eliminar(id: string): Observable<RespuestaMensaje> {
    return this.api.request<RespuestaMensaje>('DELETE', `/clientes/${id}`);
  }

  /** `GET /rnc/{rnc}`: consulta en línea a la DGII. Este endpoint se autentica con la matrícula y tiene un límite de 20 por minuto. */
  consultarRnc(rnc: string): Observable<Contribuyente> {
    return this.api
      .request<{ contribuyente: Contribuyente }>('GET', `/rnc/${rnc}`, { authorization: 'matricula' })
      .pipe(map(respuesta => respuesta.contribuyente));
  }
}
