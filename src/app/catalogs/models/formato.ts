const formatoDinero = new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' });

/** Monto en pesos dominicanos, por ejemplo `RD$12,500.00` (Guía de diseño, sección 3). */
export function formatoDop(valor: number): string {
  return formatoDinero.format(valor);
}
