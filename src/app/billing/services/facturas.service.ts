import { inject, Injectable } from '@angular/core';
import { exhaustMap, map, Observable, take, takeWhile, timer } from 'rxjs';
import { CourseApiError } from '../../shared/http/course-api.error';
import { CourseApiService } from '../../shared/http/course-api.service';
import {
  Calculo, EstadoDgii, EstadoFactura, FacturaEmitida, FacturaNueva, SolicitudCalculo,
} from '../models/factura';

/** Cada cuánto se consulta el estado en DGII y cuántas veces como máximo (~2 minutos). */
const INTERVALO_ESTADO_MS = 3_000;
const MAXIMO_CONSULTAS_ESTADO = 40;

const ESTADOS: readonly EstadoDgii[] = ['enviado', 'aceptado', 'aceptado_obs', 'rechazado'];

type Objeto = Record<string, unknown>;

function esObjeto(valor: unknown): valor is Objeto {
  return typeof valor === 'object' && valor !== null;
}

function esMonto(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isFinite(valor);
}

function texto(valor: unknown): string | null {
  return typeof valor === 'string' && valor.trim() ? valor : null;
}

function esEstado(valor: unknown): valor is EstadoDgii {
  return ESTADOS.includes(valor as EstadoDgii);
}

function formatoInesperado(que: string): never {
  throw new CourseApiError(`La API devolvió ${que} en un formato inesperado.`, 'FORMATO_INESPERADO');
}

function leerCalculo(respuesta: unknown): Calculo {
  const calculo = esObjeto(respuesta) ? respuesta['calculo'] : null;
  if (!esObjeto(calculo) || !esMonto(calculo['subtotal']) || !esMonto(calculo['total_itbis'])
    || !esMonto(calculo['total'])) {
    formatoInesperado('el cálculo de la factura');
  }
  const avisos = Array.isArray(calculo['avisos'])
    ? calculo['avisos'].filter((aviso): aviso is string => typeof aviso === 'string')
    : [];
  return {
    subtotal: calculo['subtotal'],
    descuentos: esMonto(calculo['descuentos']) ? calculo['descuentos'] : 0,
    itbis_18: esMonto(calculo['itbis_18']) ? calculo['itbis_18'] : 0,
    itbis_16: esMonto(calculo['itbis_16']) ? calculo['itbis_16'] : 0,
    total_itbis: calculo['total_itbis'],
    total: calculo['total'],
    envio_dgii: texto(calculo['envio_dgii']) ?? '',
    valida_para_emitir: calculo['valida_para_emitir'] !== false,
    avisos,
  };
}

function leerFactura(respuesta: unknown): FacturaEmitida {
  const factura = esObjeto(respuesta) ? respuesta['factura'] : null;
  if (!esObjeto(factura) || !texto(factura['id']) || !texto(factura['ncf'])
    || !esMonto(factura['total']) || !esEstado(factura['estado_dgii'])) {
    formatoInesperado('la factura emitida');
  }
  return {
    id: factura['id'] as string,
    ncf: factura['ncf'] as string,
    tipo_ecf: texto(factura['tipo_ecf']) ?? '',
    tipo_nombre: texto(factura['tipo_nombre']) ?? '',
    total: factura['total'],
    total_itbis: esMonto(factura['total_itbis']) ? factura['total_itbis'] : 0,
    estado_dgii: factura['estado_dgii'],
    mensaje_dgii: texto(factura['mensaje_dgii']),
    pdf_url: texto(factura['pdf_url']),
  };
}

function leerEstado(respuesta: unknown): EstadoFactura {
  if (!esObjeto(respuesta) || !esEstado(respuesta['estado_dgii']) || typeof respuesta['es_final'] !== 'boolean') {
    formatoInesperado('el estado de la factura');
  }
  return {
    estado_dgii: respuesta['estado_dgii'],
    nombre_estado: texto(respuesta['nombre_estado']) ?? respuesta['estado_dgii'],
    es_final: respuesta['es_final'],
    mensaje_dgii: texto(respuesta['mensaje_dgii']),
    sugerencia: texto(respuesta['sugerencia']),
  };
}

@Injectable({ providedIn: 'root' })
export class FacturasService {
  private readonly api = inject(CourseApiService);

  /** Totales previos: subtotal, ITBIS y total, sin emitir ni consumir NCF. */
  calcular(solicitud: SolicitudCalculo): Observable<Calculo> {
    return this.api.request<unknown>('POST', '/facturas/calcular', { body: solicitud }).pipe(map(leerCalculo));
  }

  /** Emite la factura en DGII TesteCF. Límite de la API: 10 por minuto y 200 por día. */
  emitir(factura: FacturaNueva): Observable<FacturaEmitida> {
    return this.api.request<unknown>('POST', '/facturas', { body: factura }).pipe(map(leerFactura));
  }

  consultarEstado(id: string): Observable<EstadoFactura> {
    return this.api.request<unknown>('GET', `/facturas/${encodeURIComponent(id)}/estado`).pipe(map(leerEstado));
  }

  /**
   * Consulta el estado en DGII cada 3 segundos hasta `es_final: true`
   * (o un máximo de ~2 minutos). Emite cada estado consultado.
   */
  seguirEstado(id: string): Observable<EstadoFactura> {
    return timer(0, INTERVALO_ESTADO_MS).pipe(
      exhaustMap(() => this.consultarEstado(id)),
      takeWhile(estado => !estado.es_final, true),
      take(MAXIMO_CONSULTAS_ESTADO),
    );
  }
}
