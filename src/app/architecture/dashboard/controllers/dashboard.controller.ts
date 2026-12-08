import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, concat, exhaustMap, map, of, startWith, Subject, timer } from 'rxjs';
import { normalizeCourseError } from '../../../shared/http/course-api.error';
import { DashboardSummary } from '../models/dashboard-statistics';
import { DashboardStatisticsService } from '../services/dashboard-statistics.service';

type DashboardState =
  | { kind: 'loading' }
  | { kind: 'session'; message: string }
  | { kind: 'error'; message: string; waiting: boolean }
  | { kind: 'ready'; summary: DashboardSummary; bars: readonly DailyBar[] };

interface DailyBar {
  date: string;
  label: string;
  count: number;
  height: number;
}

const loading: DashboardState = { kind: 'loading' };

@Injectable()
export class DashboardController {
  private readonly statistics = inject(DashboardStatisticsService);
  private readonly loadRequests = new Subject<void>();

  readonly state = toSignal(this.loadRequests.pipe(
    exhaustMap(() => this.statistics.getStatistics().pipe(
      map(({ resumen, por_dia }): DashboardState => {
        const highestCount = por_dia.reduce((highest, day) => Math.max(highest, day.cantidad), 0);
        const bars = por_dia.map(({ periodo, cantidad }) => ({
          date: periodo,
          label: periodo.slice(8) + '/' + periodo.slice(5, 7),
          count: cantidad,
          height: highestCount ? (cantidad / highestCount) * 100 : 0,
        }));
        return { kind: 'ready', summary: resumen, bars };
      }),
      catchError((error: unknown) => {
        const apiError = normalizeCourseError(error);
        if (apiError.status === 401) {
          return of<DashboardState>({
            kind: 'session',
            message: apiError.code === 'SESSION_REQUIRED'
              ? 'Inicia sesión para consultar tus estadísticas.'
              : apiError.message,
          });
        }
        const waiting = apiError.status === 429 && apiError.retryAfterSeconds > 0;
        const failure: DashboardState = { kind: 'error', message: apiError.message, waiting };
        return waiting
          ? concat(of(failure), timer(apiError.retryAfterSeconds * 1000).pipe(
              map((): DashboardState => ({ ...failure, waiting: false })),
            ))
          : of(failure);
      }),
      startWith(loading),
    )),
  ), { initialValue: loading });

  load(): void {
    this.loadRequests.next();
  }
}
