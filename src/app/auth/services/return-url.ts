const INICIO = '/dashboard';
const PANTALLAS_DE_ACCESO = /^\/auth(?:\/(?:login|register|recover|change-password)(?:[/?#]|$)|[?#]|$)/;

/**
 * Devuelve el destino interno al que volver después del login.
 * Rechaza destinos externos (`//sitio`, `https://…`, `/\sitio`) y las pantallas de acceso.
 */
export function destinoSeguro(url: string | null | undefined): string {
  if (!url || !url.startsWith('/') || url.startsWith('//') || url.includes('\\') || PANTALLAS_DE_ACCESO.test(url)) {
    return INICIO;
  }
  return url;
}

/** Parámetros para conservar el destino; vacío si no hace falta. */
export function conRegreso(url: string | null | undefined): { returnUrl?: string } {
  const destino = destinoSeguro(url);
  return destino === INICIO ? {} : { returnUrl: destino };
}
