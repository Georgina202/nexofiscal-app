import { COURSE_API_URL } from '../../shared/http/course-api.config';
import { normalizeCourseError } from '../../shared/http/course-api.error';
import { EstadoDgii, Factura } from '../models/invoice.model';

/** Colores por estado (paleta de la guía de diseño). */
export const COLOR_ESTADO: Record<EstadoDgii, string> = {
  aceptado: '#397B61',
  aceptado_obs: '#B77926',
  enviado: '#10243A',
  rechazado: '#B54444',
};

export function hasLocation(f: Factura): boolean {
  return Number.isFinite(f.ubicacion?.latitud) && Number.isFinite(f.ubicacion?.longitud);
}

/** Minúsculas y sin acentos, para búsquedas. */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Las URL de adjuntos pueden venir relativas; las hacemos absolutas contra el servidor del curso. */
export function absoluteUrl(url: string): string {
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  if (url.startsWith('/apix/')) return new URL(COURSE_API_URL).origin + url;
  return COURSE_API_URL + (url.startsWith('/') ? url : `/${url}`);
}

/** Convierte cualquier error en un mensaje claro para la interfaz. */
export function toUiError(
  e: unknown,
  fallback: string,
): { message: string; status: number; retryAfter: number } {
  const err = normalizeCourseError(e);
  const message = e instanceof Error && e.message ? e.message : err.message || fallback;
  return { message, status: err.status, retryAfter: err.retryAfterSeconds };
}

/** Lee una imagen, la reduce a máx. 1600 px y devuelve el JPEG en base64 (sin prefijo data:). */
export async function imageToBase64(file: File, maxSide = 1600): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecciona una imagen (JPG, PNG o WebP).');
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No se pudo procesar la imagen.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.85).replace(/^data:[^,]+,/, '');
  } finally {
    URL.revokeObjectURL(url);
  }
}
