import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CourseApiError } from '../../shared/http/course-api.error';
import { CourseApiService } from '../../shared/http/course-api.service';
import { ClienteOpcion, ProductoOpcion, TasaItbis } from '../models/factura';

/**
 * Búsqueda de clientes y productos para los selectores de Emisión (solo lectura).
 *
 * TEMPORAL: cuando el módulo de Clientes y productos (catalogs) publique sus
 * servicios, Emisión debe usar esos y este archivo se elimina.
 */

const RESULTADOS_POR_BUSQUEDA = 20;

type Objeto = Record<string, unknown>;

function esObjeto(valor: unknown): valor is Objeto {
  return typeof valor === 'object' && valor !== null;
}

function lista(respuesta: unknown, campo: 'clientes' | 'productos'): unknown[] {
  const valores = esObjeto(respuesta) ? respuesta[campo] : null;
  if (!Array.isArray(valores)) {
    throw new CourseApiError(`La API devolvió los ${campo} en un formato inesperado.`, 'FORMATO_INESPERADO');
  }
  return valores;
}

function aCliente(valor: unknown): ClienteOpcion | null {
  if (!esObjeto(valor) || typeof valor['id'] !== 'string' || typeof valor['nombre'] !== 'string') {
    return null;
  }
  return {
    id: valor['id'],
    nombre: valor['nombre'],
    rnc: typeof valor['rnc'] === 'string' && valor['rnc'] ? valor['rnc'] : null,
  };
}

function aProducto(valor: unknown): ProductoOpcion | null {
  if (!esObjeto(valor) || typeof valor['id'] !== 'string' || typeof valor['nombre'] !== 'string'
    || typeof valor['precio'] !== 'number') {
    return null;
  }
  const tasa = valor['tasa_itbis'];
  return {
    id: valor['id'],
    nombre: valor['nombre'],
    precio: valor['precio'],
    tasa_itbis: (tasa === 16 || tasa === 0 ? tasa : 18) as TasaItbis,
  };
}

@Injectable({ providedIn: 'root' })
export class CatalogoEmisionService {
  private readonly api = inject(CourseApiService);

  buscarClientes(texto: string): Observable<readonly ClienteOpcion[]> {
    return this.api.request<unknown>('GET', '/clientes', {
      params: { q: texto.trim(), por_pagina: RESULTADOS_POR_BUSQUEDA },
    }).pipe(map(respuesta => lista(respuesta, 'clientes').map(aCliente)
      .filter((cliente): cliente is ClienteOpcion => cliente !== null)));
  }

  buscarProductos(texto: string): Observable<readonly ProductoOpcion[]> {
    return this.api.request<unknown>('GET', '/productos', {
      params: { q: texto.trim(), activo: true, por_pagina: RESULTADOS_POR_BUSQUEDA },
    }).pipe(map(respuesta => lista(respuesta, 'productos').map(aProducto)
      .filter((producto): producto is ProductoOpcion => producto !== null)));
  }
}
