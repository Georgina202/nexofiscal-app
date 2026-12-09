import { normalizeCourseError } from '../../shared/http/course-api.error';

export function communityApiError(error: unknown): string {
  const apiError = normalizeCourseError(error);

  if (apiError.status === 401) {
    return 'Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.';
  }

  if (apiError.status === 404) {
    return 'El contenido solicitado no está disponible.';
  }

  return apiError.message;
}
