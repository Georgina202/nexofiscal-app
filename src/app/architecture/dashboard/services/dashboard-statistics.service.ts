import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CourseApiError } from '../../../shared/http/course-api.error';
import { CourseApiService } from '../../../shared/http/course-api.service';
import { DailyStatistics, DashboardStatistics } from '../models/dashboard-statistics';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isDay(value: unknown): value is DailyStatistics {
  return isObject(value) && typeof value['periodo'] === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(value['periodo']) && isCount(value['cantidad']);
}

function readStatistics(payload: unknown): DashboardStatistics {
  if (isObject(payload) && payload['ok'] === true) {
    const summary = payload['resumen'];
    const days = payload['por_dia'];
    if (isObject(summary) && isCount(summary['facturas'])
      && isAmount(summary['total']) && isAmount(summary['itbis'])
      && Array.isArray(days) && days.every(isDay)) {
      return {
        resumen: { facturas: summary['facturas'], total: summary['total'], itbis: summary['itbis'] },
        por_dia: [...days].sort((first, second) => first.periodo.localeCompare(second.periodo)),
      };
    }
  }

  throw new CourseApiError('La API devolvió estadísticas en un formato inesperado.', 'INVALID_STATISTICS');
}

@Injectable({ providedIn: 'root' })
export class DashboardStatisticsService {
  private readonly api = inject(CourseApiService);

  getStatistics(): Observable<DashboardStatistics> {
    return this.api.request<unknown>('GET', '/estadisticas').pipe(map(readStatistics));
  }
}
