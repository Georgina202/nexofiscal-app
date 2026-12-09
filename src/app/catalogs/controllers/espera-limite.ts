import { signal } from '@angular/core';
import { CourseApiError } from '../../shared/http/course-api.error';

/** Tope de espera que se muestra, para que un valor raro del API no deje un botón bloqueado demasiado tiempo. */
const ESPERA_MAXIMA_SEGUNDOS = 120;

/**
 * Cuenta regresiva para el error 429 (`reintentar_en`). Mientras `segundos()` sea mayor que 0
 * la vista mantiene desactivado el botón que repetiría la llamada: nunca se reintenta en bucle.
 */
export class EsperaLimite {
  readonly segundos = signal(0);
  private temporizador: ReturnType<typeof setInterval> | undefined;

  iniciar(segundos: number): void {
    this.detener();
    this.segundos.set(Math.min(Math.max(Math.ceil(segundos), 1), ESPERA_MAXIMA_SEGUNDOS));
    this.temporizador = setInterval(() => {
      const restantes = this.segundos() - 1;
      this.segundos.set(Math.max(restantes, 0));
      if (restantes <= 0) {
        this.detener();
      }
    }, 1000);
  }

  detener(): void {
    if (this.temporizador !== undefined) {
      clearInterval(this.temporizador);
      this.temporizador = undefined;
    }
    this.segundos.set(0);
  }
}

/** Espera usada cuando el API responde 429 pero no indica `reintentar_en` ni `Retry-After`. */
const ESPERA_429_POR_DEFECTO_SEGUNDOS = 30;

/** Segundos que hay que esperar antes de repetir la llamada; 0 si el error no es por límite de uso. */
export function segundosDeEspera(error: CourseApiError): number {
  if (error.retryAfterSeconds > 0) {
    return error.retryAfterSeconds;
  }
  return error.status === 429 ? ESPERA_429_POR_DEFECTO_SEGUNDOS : 0;
}
