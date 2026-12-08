import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CourseCredentials } from '../../shared/http/course-api.config';
import { Sesion, Usuario } from '../models/usuario';

const CLAVE_MATRICULA = 'nexofiscal.matricula';
const CLAVE_SESION = 'nexofiscal.sesion';

function leer<T>(clave: string): T | null {
  try {
    const valor = localStorage.getItem(clave);
    return valor ? JSON.parse(valor) as T : null;
  } catch {
    return null;
  }
}

function sesionVigente(sesion: Sesion | null): Sesion | null {
  if (!sesion?.token || !sesion.usuario) {
    return null;
  }
  const expira = Date.parse(sesion.expira);
  return Number.isFinite(expira) && expira <= Date.now() ? null : sesion;
}

/**
 * Sesión guardada en el teléfono. Es la única fuente del token y de la matrícula
 * que usan los interceptores de la API (COURSE_CREDENTIALS).
 */
@Injectable({ providedIn: 'root' })
export class SessionStore implements CourseCredentials {
  private readonly router = inject(Router);
  private readonly matriculaGuardada = signal<string | null>(leer<string>(CLAVE_MATRICULA));
  private readonly sesionActual = signal<Sesion | null>(sesionVigente(leer<Sesion>(CLAVE_SESION)));

  readonly matricula = this.matriculaGuardada.asReadonly();
  readonly sesion = this.sesionActual.asReadonly();
  readonly usuario = computed(() => this.sesionActual()?.usuario ?? null);
  readonly activa = computed(() => this.sesionActual() !== null);
  readonly debeCambiarClave = computed(() => this.sesionActual()?.debeCambiarClave ?? false);

  get captainMatricula(): string | null {
    return this.matriculaGuardada();
  }

  get sessionToken(): string | null {
    const sesion = sesionVigente(this.sesionActual());
    if (!sesion && this.sesionActual()) {
      this.cerrar();
    }
    return sesion?.token ?? null;
  }

  guardarMatricula(matricula: string): void {
    this.matriculaGuardada.set(matricula);
    localStorage.setItem(CLAVE_MATRICULA, JSON.stringify(matricula));
  }

  iniciar(sesion: Sesion): void {
    this.guardar(sesion);
  }

  actualizarUsuario(usuario: Usuario, debeCambiarClave?: boolean): void {
    const sesion = this.sesionActual();
    if (sesion) {
      this.guardar({ ...sesion, usuario, debeCambiarClave: debeCambiarClave ?? sesion.debeCambiarClave });
    }
  }

  claveCambiada(): void {
    const sesion = this.sesionActual();
    if (sesion) {
      this.guardar({ ...sesion, debeCambiarClave: false });
    }
  }

  cerrar(): void {
    this.sesionActual.set(null);
    localStorage.removeItem(CLAVE_SESION);
  }

  onSessionExpired(expiredToken: string): void {
    if (this.sesionActual()?.token === expiredToken) {
      this.cerrar();
      void this.router.navigate(['/auth/login'], { queryParams: { expirada: 1 } });
    }
  }

  private guardar(sesion: Sesion): void {
    this.sesionActual.set(sesion);
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  }
}
