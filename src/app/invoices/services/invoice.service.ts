import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { COURSE_API_URL } from '../../shared/http/course-api.config';
import { CourseApiService } from '../../shared/http/course-api.service';
import {
  Adjunto,
  AdjuntoNuevo,
  AdjuntoResponse,
  CompartirResponse,
  Factura,
  FacturaResponse,
  FacturasResponse,
} from '../models/invoice.model';
import {
  MOCK_COMPARTIR,
  USE_MOCK,
  mockAddAttachment,
  mockDeleteAttachment,
  mockGet,
  mockList,
} from './invoice.mock';

/**
 * Modelo (capa de acceso a la API). Todo el HTTP pasa por CourseApiService,
 * que por defecto usa el token de sesión.
 */
@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private readonly api = inject(CourseApiService);
  private readonly http = inject(HttpClient);

  /** GET /facturas: solo las facturas del usuario logueado, con su ubicación. */
  async list(pagina = 1, porPagina = 20): Promise<FacturasResponse> {
    if (USE_MOCK) return mockList();

    const res = await firstValueFrom(
      this.api.request<FacturasResponse>('GET', '/facturas', { params: { pagina, por_pagina: porPagina } }),
    );
    if (!res || res.ok !== true || !Array.isArray(res.facturas) || typeof res.total !== 'number') {
      throw new Error('La respuesta de /facturas no tiene el formato esperado.');
    }
    return res;
  }

  /** GET /facturas/{id}: detalle con ítems y estado (si estaba "enviado", la API consulta a la DGII). */
  async get(id: string): Promise<Factura> {
    if (USE_MOCK) {
      const f = mockGet(id);
      if (!f) throw new Error('No se encontró la factura.');
      return f;
    }
    const res = await firstValueFrom(
      this.api.request<FacturaResponse>('GET', `/facturas/${encodeURIComponent(id)}`),
    );
    if (!res || res.ok !== true || !res.factura) {
      throw new Error('La respuesta de la factura no tiene el formato esperado.');
    }
    return res.factura;
  }

  /** GET /facturas/{id}/pdf: respuesta binaria, por eso va con HttpClient directo (mismo contexto de sesión). */
  async pdf(id: string): Promise<Blob> {
    const pdf = await firstValueFrom(
      this.http.get(`${COURSE_API_URL}/facturas/${encodeURIComponent(id)}/pdf`, {
        responseType: 'blob',
        timeout: 15_000,
      }),
    );
    if (await pdf.slice(0, 5).text() !== '%PDF-') {
      throw new Error('La API no devolvió un PDF válido.');
    }
    return pdf;
  }

  /** POST /facturas/{id}/compartir: link público temporal del PDF (1 a 168 horas). */
  async share(id: string, horas = 24): Promise<CompartirResponse> {
    if (USE_MOCK) return MOCK_COMPARTIR;

    const res = await firstValueFrom(
      this.api.request<CompartirResponse>('POST', `/facturas/${encodeURIComponent(id)}/compartir`, {
        body: { horas },
      }),
    );
    if (!res || res.ok !== true || !res.url) {
      throw new Error('La respuesta de /compartir no tiene el formato esperado.');
    }
    return res;
  }

  /** POST /facturas/{id}/adjuntos: foto, recibo o firma (máx. 5 por factura, 6 MB). */
  async addAttachment(id: string, body: AdjuntoNuevo): Promise<Adjunto> {
    if (USE_MOCK) return mockAddAttachment(id, body);

    const res = await firstValueFrom(
      this.api.request<AdjuntoResponse>('POST', `/facturas/${encodeURIComponent(id)}/adjuntos`, { body }),
    );
    if (!res || res.ok !== true || !res.adjunto) {
      throw new Error('La respuesta de /adjuntos no tiene el formato esperado.');
    }
    return res.adjunto;
  }

  /** DELETE /facturas/{id}/adjuntos/{adjunto_id}. */
  async deleteAttachment(id: string, adjuntoId: string): Promise<void> {
    if (USE_MOCK) return mockDeleteAttachment(id, adjuntoId);

    await firstValueFrom(
      this.api.request<{ ok: boolean }>(
        'DELETE',
        `/facturas/${encodeURIComponent(id)}/adjuntos/${encodeURIComponent(adjuntoId)}`,
      ),
    );
  }
}
