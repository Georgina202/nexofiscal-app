import { HttpContextToken } from '@angular/common/http';
import { InjectionToken } from '@angular/core';

export const COURSE_API_URL = 'https://factura.ia3x.com/apix';

export type CourseAuthorization = 'session' | 'matricula' | 'none';
export const COURSE_AUTHORIZATION = new HttpContextToken<CourseAuthorization>(() => 'session');

export interface CourseCredentials {
  readonly captainMatricula: string | null;
  readonly sessionToken: string | null;
  onSessionExpired(expiredToken: string): void;
}

export const COURSE_CREDENTIALS = new InjectionToken<CourseCredentials>('Credenciales de la API del curso', {
  providedIn: 'root',
  factory: () => ({
    captainMatricula: null,
    sessionToken: null,
    onSessionExpired: () => undefined,
  }),
});
