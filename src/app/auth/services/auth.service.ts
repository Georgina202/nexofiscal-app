import { inject, Injectable } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { CourseApiError } from '../../shared/http/course-api.error';
import { CourseApiService } from '../../shared/http/course-api.service';
import { NuevoUsuario, Perfil, Sesion, Usuario } from '../models/usuario';
import { SessionStore } from './session.store';

type Respuesta = Record<string, unknown>;

function esObjeto(valor: unknown): valor is Respuesta {
  return typeof valor === 'object' && valor !== null;
}

function invalida(): CourseApiError {
  return new CourseApiError('La API devolvió una respuesta inesperada.', 'INVALID_RESPONSE');
}

function leerUsuario(valor: unknown): Usuario {
  if (!esObjeto(valor) || typeof valor['id'] !== 'string' || typeof valor['correo'] !== 'string') {
    throw invalida();
  }
  const texto = (campo: string) => typeof valor[campo] === 'string' ? valor[campo] as string : '';
  const opcional = (campo: string) => typeof valor[campo] === 'string' ? valor[campo] as string : null;
  return {
    id: valor['id'],
    correo: valor['correo'],
    nombre: texto('nombre'),
    apellido: texto('apellido'),
    matricula: texto('matricula'),
    creado: texto('creado'),
    ultimo_login: opcional('ultimo_login'),
    foto_url: opcional('foto_url'),
  };
}

function mensaje(respuesta: Respuesta, porDefecto: string): string {
  return typeof respuesta['mensaje'] === 'string' ? respuesta['mensaje'] : porDefecto;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(CourseApiService);
  private readonly session = inject(SessionStore);

  registrar(datos: NuevoUsuario): Observable<string> {
    return this.api.request<Respuesta>('POST', '/usuarios', { authorization: 'matricula', body: datos })
      .pipe(map(respuesta => mensaje(respuesta, 'Cuenta creada.')));
  }

  iniciarSesion(correo: string, clave: string): Observable<Sesion> {
    return this.api.request<Respuesta>('POST', '/auth/login', { authorization: 'matricula', body: { correo, clave } })
      .pipe(
        map((respuesta): Sesion => {
          if (typeof respuesta['token'] !== 'string' || !respuesta['token']) {
            throw invalida();
          }
          return {
            token: respuesta['token'],
            expira: typeof respuesta['expira'] === 'string' ? respuesta['expira'] : '',
            debeCambiarClave: respuesta['debe_cambiar_clave'] === true,
            usuario: leerUsuario(respuesta['usuario']),
          };
        }),
        tap(sesion => this.session.iniciar(sesion)),
      );
  }

  /** Devuelve la clave temporal generada por la API. */
  recuperarClave(correo: string): Observable<string> {
    return this.api.request<Respuesta>('POST', '/auth/reset', { authorization: 'matricula', body: { correo } })
      .pipe(map(respuesta => {
        if (typeof respuesta['clave_temporal'] !== 'string') {
          throw invalida();
        }
        return respuesta['clave_temporal'];
      }));
  }

  cambiarClave(nueva: string, actual?: string): Observable<string> {
    const body = actual ? { actual, nueva } : { nueva };
    return this.api.request<Respuesta>('POST', '/auth/cambiar-clave', { body }).pipe(
      map(respuesta => mensaje(respuesta, 'Contraseña actualizada.')),
      tap(() => this.session.claveCambiada()),
    );
  }

  obtenerPerfil(): Observable<Perfil> {
    return this.api.request<Respuesta>('GET', '/auth/me').pipe(
      map((respuesta): Perfil => {
        const estudiante = respuesta['estudiante'];
        return {
          usuario: leerUsuario(respuesta['usuario']),
          debeCambiarClave: respuesta['debe_cambiar_clave'] === true,
          estudiante: esObjeto(estudiante) && typeof estudiante['nombre'] === 'string' ? estudiante['nombre'] : null,
        };
      }),
      tap(perfil => this.session.actualizarUsuario(perfil.usuario, perfil.debeCambiarClave)),
    );
  }

  subirFoto(foto: Blob, nombre: string): Observable<string> {
    const datos = new FormData();
    datos.append('foto', foto, nombre);
    return this.api.request<Respuesta>('POST', '/auth/me/foto', { body: datos }).pipe(
      map(respuesta => {
        if (typeof respuesta['foto_url'] !== 'string') {
          throw invalida();
        }
        return respuesta['foto_url'];
      }),
      tap(fotoUrl => {
        const usuario = this.session.usuario();
        if (usuario) {
          this.session.actualizarUsuario({ ...usuario, foto_url: fotoUrl });
        }
      }),
    );
  }

  /** Invalida el token en la API; la sesión local se borra aunque la llamada falle. */
  cerrarSesion(): Observable<string> {
    return this.api.request<Respuesta>('POST', '/auth/logout').pipe(
      map(respuesta => mensaje(respuesta, 'Sesión cerrada.')),
    );
  }
}
