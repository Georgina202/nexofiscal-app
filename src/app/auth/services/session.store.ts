import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Preferences } from '@capacitor/preferences';
import { CourseCredentials } from '../../shared/http/course-api.config';
import { Sesion, Usuario } from '../models/usuario';
import { conRegreso } from './return-url';

/** Matrícula del capitán del equipo (registrada en el foro). La API la exige antes del login. */
export const MATRICULA_CAPITAN = '20209349';
const CLAVE_SESION = 'nexofiscal.sesion';

function convertir(valor: string | null): Sesion | null {
  try {
    return valor ? JSON.parse(valor) as Sesion : null;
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
 * Sesión guardada en el teléfono con Capacitor Preferences (SharedPreferences en Android).
 * Es la única fuente del token y de la matrícula que usan los interceptores de la API
 * (COURSE_CREDENTIALS). Se carga una vez al arrancar la app con `cargar()`.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore implements CourseCredentials {
  private readonly router = inject(Router);
  private readonly sesionActual = signal<Sesion | null>(null);

  readonly sesion = this.sesionActual.asReadonly();
  readonly usuario = computed(() => this.sesionActual()?.usuario ?? null);
  readonly activa = computed(() => this.sesionActual() !== null);
  readonly debeCambiarClave = computed(() => this.sesionActual()?.debeCambiarClave ?? false);

  get captainMatricula(): string {
    return MATRICULA_CAPITAN;
  }

  get sessionToken(): string | null {
    const sesion = sesionVigente(this.sesionActual());
    if (!sesion && this.sesionActual()) {
      this.cerrar();
    }
    return sesion?.token ?? null;
  }

  /** Lee la sesión guardada. Se ejecuta al arrancar, antes de la primera navegación. */
  async cargar(): Promise<void> {
    try {
      let { value } = await Preferences.get({ key: CLAVE_SESION });
      // Sesiones guardadas por versiones anteriores de la app.
      const anterior = localStorage.getItem(CLAVE_SESION);
      if (anterior !== null) {
        localStorage.removeItem(CLAVE_SESION);
        if (value === null) {
          value = anterior;
          await Preferences.set({ key: CLAVE_SESION, value });
        }
      }
      const sesion = sesionVigente(convertir(value));
      this.sesionActual.set(sesion);
      if (!sesion && value !== null) {
        await Preferences.remove({ key: CLAVE_SESION });
      }
    } catch {
      this.sesionActual.set(null);
    }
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
    void Preferences.remove({ key: CLAVE_SESION });
  }

  onSessionExpired(expiredToken: string): void {
    if (this.sesionActual()?.token === expiredToken) {
      this.cerrar();
      // Se conserva la pantalla activa para volver a ella después del login.
      void this.router.navigate(['/auth/login'], { queryParams: { expirada: 1, ...conRegreso(this.router.url) } });
    }
  }

  private guardar(sesion: Sesion): void {
    this.sesionActual.set(sesion);
    void Preferences.set({ key: CLAVE_SESION, value: JSON.stringify(sesion) });
  }
}
