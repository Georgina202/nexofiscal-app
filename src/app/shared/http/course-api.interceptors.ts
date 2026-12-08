import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, map, throwError } from 'rxjs';
import { COURSE_API_URL, COURSE_AUTHORIZATION, COURSE_CREDENTIALS } from './course-api.config';
import { CourseApiError, normalizeCourseError } from './course-api.error';

const isCourseApi = (url: string): boolean =>
  url === COURSE_API_URL || url.startsWith(COURSE_API_URL + '/');

export const courseAuthorizationInterceptor: HttpInterceptorFn = (request, next) => {
  if (!isCourseApi(request.url)) {
    return next(request);
  }

  const mode = request.context.get(COURSE_AUTHORIZATION);
  if (mode === 'none') {
    return next(request.clone({ headers: request.headers.delete('Authorization') }));
  }

  const credentials = inject(COURSE_CREDENTIALS);
  const value = mode === 'session' ? credentials.sessionToken : credentials.captainMatricula;
  if (!value?.trim()) {
    const error = mode === 'session'
      ? new CourseApiError('Esta operación requiere una sesión iniciada.', 'SESSION_REQUIRED', 401)
      : new CourseApiError('Hace falta configurar la matrícula del capitán.', 'MATRICULA_REQUIRED', 401);
    return throwError(() => error);
  }

  return next(request.clone({ setHeaders: { Authorization: value.trim() } })).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof CourseApiError && error.status === 401 &&
        mode === 'session' && credentials.sessionToken === value
      ) {
        credentials.onSessionExpired(value);
      }
      return throwError(() => error);
    }),
  );
};

export const courseErrorInterceptor: HttpInterceptorFn = (request, next) => {
  if (!isCourseApi(request.url)) {
    return next(request);
  }

  return next(request).pipe(
    map(event => {
      if (!(event instanceof HttpResponse)) {
        return event;
      }
      const body = event.body;
      if (typeof body === 'object' && body !== null && 'ok' in body && body.ok === false) {
        const { error, codigo } = body as { error?: unknown; codigo?: unknown };
        throw new CourseApiError(
          typeof error === 'string' && error.trim() ? error : 'La API no pudo completar la solicitud.',
          typeof codigo === 'string' ? codigo : 'API_ERROR',
          event.status,
        );
      }
      return event;
    }),
    catchError((error: unknown) => throwError(() => normalizeCourseError(error))),
  );
};
