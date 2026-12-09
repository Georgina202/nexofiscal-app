/**
 * Modelos del módulo de Emisión.
 * Fuente: Swagger de la API del curso (v1.5.0), esquemas FacturaNueva, Item,
 * Calculo, Factura y la respuesta de GET /facturas/{id}/estado.
 */

/** 31 = Crédito Fiscal (requiere RNC), 32 = Consumo. */
export type TipoEcf = '31' | '32';

export type TasaItbis = 18 | 16 | 0;

export type EstadoDgii = 'enviado' | 'aceptado' | 'aceptado_obs' | 'rechazado';

/** Línea que se envía a la API. Con `producto_id` la API completa descripción, precio y tasa. */
export interface ItemFactura {
  readonly producto_id: string;
  readonly cantidad: number;
}

/** Cuerpo de POST /facturas. */
export interface FacturaNueva {
  readonly tipo_ecf: TipoEcf;
  readonly cliente_id?: string;
  readonly items: readonly ItemFactura[];
  readonly latitud: number;
  readonly longitud: number;
  readonly tipo_pago: 1 | 2;
  readonly forma_pago: number;
  readonly uid: string;
}

/** Cuerpo de POST /facturas/calcular (no toca DGII ni consume NCF). */
export interface SolicitudCalculo {
  readonly tipo_ecf: TipoEcf;
  readonly cliente_id?: string;
  readonly items: readonly ItemFactura[];
}

/** Respuesta `calculo` de POST /facturas/calcular. */
export interface Calculo {
  readonly subtotal: number;
  readonly descuentos: number;
  readonly itbis_18: number;
  readonly itbis_16: number;
  readonly total_itbis: number;
  readonly total: number;
  readonly envio_dgii: string;
  readonly valida_para_emitir: boolean;
  readonly avisos: readonly string[];
}

/** Respuesta `factura` de POST /facturas (solo los campos que usa Emisión). */
export interface FacturaEmitida {
  readonly id: string;
  readonly ncf: string;
  readonly tipo_ecf: string;
  readonly tipo_nombre: string;
  readonly total: number;
  readonly total_itbis: number;
  readonly estado_dgii: EstadoDgii;
  readonly mensaje_dgii: string | null;
  readonly pdf_url: string | null;
}

/** Respuesta de GET /facturas/{id}/estado. */
export interface EstadoFactura {
  readonly estado_dgii: EstadoDgii;
  readonly nombre_estado: string;
  readonly es_final: boolean;
  readonly mensaje_dgii: string | null;
  readonly sugerencia: string | null;
}

/** Cliente tal como lo necesita el selector de Emisión (GET /clientes). */
export interface ClienteOpcion {
  readonly id: string;
  readonly nombre: string;
  readonly rnc: string | null;
}

/** Producto tal como lo necesita el selector de Emisión (GET /productos). */
export interface ProductoOpcion {
  readonly id: string;
  readonly nombre: string;
  readonly precio: number;
  readonly tasa_itbis: TasaItbis;
}

/** Línea de la factura en pantalla (producto elegido + cantidad). */
export interface LineaFactura {
  readonly producto: ProductoOpcion;
  readonly cantidad: number;
}

export interface Coordenadas {
  readonly latitud: number;
  readonly longitud: number;
}

/** Formas de pago del catálogo DGII que ofrece la pantalla. */
export const FORMAS_PAGO: readonly { readonly codigo: number; readonly nombre: string }[] = [
  { codigo: 1, nombre: 'Efectivo' },
  { codigo: 2, nombre: 'Cheque o transferencia' },
  { codigo: 3, nombre: 'Tarjeta de débito' },
  { codigo: 4, nombre: 'Tarjeta de crédito' },
];

/** RNC (9 dígitos) o cédula (11 dígitos). */
export function esRncValido(rnc: string | null): boolean {
  return !!rnc && /^(\d{9}|\d{11})$/.test(rnc);
}
