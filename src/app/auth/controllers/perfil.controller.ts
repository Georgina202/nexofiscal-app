import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastController } from '@ionic/angular';
import { catchError, from, map, of, switchMap } from 'rxjs';
import { CourseApiError, normalizeCourseError } from '../../shared/http/course-api.error';
import { Perfil } from '../models/usuario';
import { AuthService } from '../services/auth.service';
import { SessionStore } from '../services/session.store';
import { EstadoEnvio } from './envio';

type EstadoPerfil =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; perfil: Perfil };

const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
const MAXIMO_FOTO = 6 * 1024 * 1024;
const LADO_FOTO = 1024;

/** Reduce la foto antes de subirla para no pasar el límite de 6 MB con fotos de cámara. */
async function reducirFoto(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO_FOTO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext('2d')?.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  const reducida = await new Promise<Blob | null>(resolver => lienzo.toBlob(resolver, 'image/jpeg', 0.85));
  return reducida ?? archivo;
}

@Injectable()
export class PerfilController {
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);

  readonly estado = signal<EstadoPerfil>({ kind: 'loading' });
  readonly foto = new EstadoEnvio(this.destroyRef);
  readonly salida = new EstadoEnvio(this.destroyRef);

  cargar(): void {
    const usuario = this.session.usuario();
    // Se muestra lo guardado mientras se consulta la API.
    this.estado.set(usuario
      ? { kind: 'ready', perfil: { usuario, debeCambiarClave: this.session.debeCambiarClave(), estudiante: null } }
      : { kind: 'loading' });
    this.auth.obtenerPerfil().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: perfil => this.estado.set({ kind: 'ready', perfil }),
      error: (causa: unknown) => {
        const error = normalizeCourseError(causa);
        // Un 401 ya lleva al login; con datos guardados se siguen mostrando.
        if (error.status !== 401 && this.estado().kind !== 'ready') {
          this.estado.set({ kind: 'error', message: error.message });
        }
      },
    });
  }

  subirFoto(archivo: File | undefined): void {
    if (!archivo) {
      return;
    }
    if (!TIPOS_FOTO.includes(archivo.type)) {
      this.foto.error.set('Elige una imagen JPG, PNG o WebP.');
      return;
    }
    const solicitud = from(reducirFoto(archivo)).pipe(
      catchError(() => of<Blob>(archivo)),
      map(foto => {
        if (foto.size > MAXIMO_FOTO) {
          throw new CourseApiError('La imagen supera 6 MB. Elige una más pequeña.', 'FOTO_GRANDE');
        }
        return foto;
      }),
      switchMap(foto => this.auth.subirFoto(foto, foto === archivo ? archivo.name : 'perfil.jpg')),
    );
    this.foto.ejecutar(solicitud, async () => {
      const estado = this.estado();
      const usuario = this.session.usuario();
      if (estado.kind === 'ready' && usuario) {
        this.estado.set({ kind: 'ready', perfil: { ...estado.perfil, usuario } });
      }
      const aviso = await this.toast.create({ message: 'Foto de perfil actualizada.', color: 'success', duration: 2500 });
      await aviso.present();
    });
  }

  cerrarSesion(): void {
    const terminar = async (mensaje: string) => {
      this.session.cerrar();
      await this.router.navigateByUrl('/auth/login', { replaceUrl: true });
      const aviso = await this.toast.create({ message: mensaje, color: 'success', duration: 2500 });
      await aviso.present();
    };
    // Aunque la API falle, la sesión se cierra en el teléfono.
    this.salida.ejecutar(this.auth.cerrarSesion(), terminar, () => void terminar('Sesión cerrada en este teléfono.'));
  }
}
