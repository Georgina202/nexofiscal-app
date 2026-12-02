import { HttpErrorResponse } from '@angular/common/http';

export class CourseApiError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status = 0,
    readonly retryAfterSeconds = 0,
  ) {
    super(message);
    this.name = 'CourseApiError';
  }
}

export function normalizeCourseError(error: unknown): CourseApiError {
  if (error instanceof CourseApiError) {
    return error;
  }
  if (!(error instanceof HttpErrorResponse)) {
    return new CourseApiError('No se pudo completar la solicitud.', 'UNEXPECTED');
  }

  const body = error.error;
  const fallback = body?.name === 'TimeoutError'
    ? 'La API tardó demasiado en responder. Inténtalo de nuevo.'
    : error.status === 0
      ? 'No se pudo conectar con la API. Revisa tu conexión e inténtalo de nuevo.'
      : 'No se pudo completar la solicitud. Inténtalo de nuevo.';
  const message = typeof body?.error === 'string' && body.error.trim() ? body.error : fallback;
  const code = typeof body?.codigo === 'string' ? body.codigo : 'HTTP_ERROR';
  const retryHeader = error.headers.get('Retry-After') ?? '';
  const retryHeaderSeconds = /^\d+$/.test(retryHeader)
    ? Number(retryHeader)
    : Math.ceil((Date.parse(retryHeader) - Date.now()) / 1000);
  const retrySeconds = [retryHeaderSeconds, body?.reintentar_en]
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));

  return new CourseApiError(message, code, error.status, Math.max(0, ...retrySeconds));
}
