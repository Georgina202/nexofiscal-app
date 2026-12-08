import { DestroyRef, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup } from '@angular/forms';
import { finalize, Observable, timer } from 'rxjs';
import { CourseApiError, normalizeCourseError } from '../../shared/http/course-api.error';

/** Estado común de los formularios de autenticación: enviando, error y espera por límite (429). */
export class EstadoEnvio {
  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);
  readonly esperando = signal(false);

  constructor(private readonly destroyRef: DestroyRef) {}

  /** Valida el formulario y, si es válido, envía la solicitud una sola vez. */
  enviar<T>(
    form: FormGroup,
    solicitud: () => Observable<T>,
    alTerminar: (valor: T) => void,
    alFallar?: (error: CourseApiError) => void,
  ): void {
    form.markAllAsTouched();
    if (form.invalid || this.enviando() || this.esperando()) {
      return;
    }
    this.ejecutar(solicitud(), alTerminar, alFallar);
  }

  ejecutar<T>(solicitud: Observable<T>, alTerminar: (valor: T) => void, alFallar?: (error: CourseApiError) => void): void {
    this.error.set(null);
    this.enviando.set(true);
    solicitud.pipe(
      finalize(() => this.enviando.set(false)),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: alTerminar,
      error: (causa: unknown) => {
        const error = normalizeCourseError(causa);
        this.error.set(error.message);
        if (error.status === 429) {
          this.esperar(error.retryAfterSeconds || 60);
        }
        alFallar?.(error);
      },
    });
  }

  private esperar(segundos: number): void {
    this.esperando.set(true);
    timer(segundos * 1000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.esperando.set(false));
  }
}
