import { Injectable } from '@angular/core';
import { Coordenadas } from '../models/factura';

/**
 * Ubicación GPS real del teléfono para cada factura (obligatoria en POST /facturas).
 *
 * Usa la geolocalización del WebView de Capacitor, que en Android pide el permiso
 * de ubicación declarado en AndroidManifest.xml. Si el equipo instala
 * @capacitor/geolocation, solo cambia este archivo.
 */
@Injectable({ providedIn: 'root' })
export class UbicacionService {
  obtener(): Promise<Coordenadas> {
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        reject(new Error('Este dispositivo no permite obtener la ubicación.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve({
          latitud: Number(coords.latitude.toFixed(6)),
          longitud: Number(coords.longitude.toFixed(6)),
        }),
        error => reject(new Error(
          error.code === error.PERMISSION_DENIED
            ? 'Activa el permiso de ubicación para emitir la factura.'
            : error.code === error.TIMEOUT
              ? 'La ubicación tardó demasiado. Revisa el GPS e inténtalo de nuevo.'
              : 'No se pudo obtener la ubicación. Revisa que el GPS esté encendido.',
        )),
        { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
      );
    });
  }
}
