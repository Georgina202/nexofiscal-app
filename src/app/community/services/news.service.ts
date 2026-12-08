import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { CourseApiService } from '../../shared/http/course-api.service';
import type { NewsDetail, NewsListResponse } from '../models/news.model';

@Injectable({ providedIn: 'root' })
export class NewsService {
  private readonly api = inject(CourseApiService);

  list(pagina = 1, porPagina = 10): Observable<NewsListResponse> {
    return this.api.request<NewsListResponse>('GET', '/noticias', {
      authorization: 'matricula',
      params: { pagina, por_pagina: porPagina },
    });
  }

  detail(id: number): Observable<NewsDetail> {
    return this.api.request<unknown>('GET', `/noticias/${id}`, { authorization: 'matricula' }).pipe(
      map(response => this.readDetail(response)),
    );
  }

  private readDetail(response: unknown): NewsDetail {
    // OpenAPI 1.5.0 documenta los campos, pero omite el esquema envolvente
    // de este endpoint. Se aceptan las dos formas coherentes con el API.
    const record = this.asRecord(response);
    const candidate = this.asRecord(record['noticia'] ?? record);

    if (typeof candidate['id'] !== 'number' || typeof candidate['titulo'] !== 'string') {
      throw new Error('Respuesta de noticia inválida');
    }

    return {
      id: candidate['id'],
      titulo: candidate['titulo'],
      descripcion: this.stringValue(candidate['descripcion']),
      imagen: typeof candidate['imagen'] === 'string' ? candidate['imagen'] : null,
      fecha: this.stringValue(candidate['fecha']),
      url: this.stringValue(candidate['url']),
      contenido: this.stringValue(candidate['contenido']),
    };
  }

  private asRecord(value: unknown): Record<string, unknown> {
    return typeof value === 'object' && value !== null ? value as Record<string, unknown> : {};
  }

  private stringValue(value: unknown): string {
    return typeof value === 'string' ? value : '';
  }
}
