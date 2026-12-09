// Modelos del módulo de facturas, basados en OpenAPI 1.5.0 (schemas Factura y Adjunto).

export type EstadoDgii = 'enviado' | 'aceptado' | 'aceptado_obs' | 'rechazado';
export type CategoriaAdjunto = 'recibo' | 'firma' | 'foto' | 'otro';

export interface Adjunto {
  id: string;
  categoria: CategoriaAdjunto;
  descripcion?: string;
  url: string; // URL pública, no necesita header Authorization
  mime?: string;
  tamano?: number;
  creado?: string;
}

export interface FacturaItem {
  linea?: number;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  descuento?: number;
  tasa_itbis?: number;
  itbis?: number;
  subtotal?: number;
}

export interface NotaRelacionada {
  id: string;
  tipo_ecf: string;
  ncf: string;
  total: number;
  estado_dgii: string;
}

export interface Factura {
  id: string;
  tipo_ecf: string;
  tipo_nombre: string;
  ncf: string;
  fecha_emision: string;
  receptor?: { rnc?: string; razon_social?: string; direccion?: string };
  subtotal: number;
  total_itbis: number;
  total: number;
  estado_dgii: EstadoDgii;
  track_id?: string | null;
  mensaje_dgii?: string | null;
  ubicacion?: { latitud: number; longitud: number };
  qr_url?: string;
  referencia?: { factura_id: string; ncf: string; fecha?: string; codigo?: number; codigo_nombre?: string } | null;
  anulada: boolean;
  saldo?: number | null;
  notas_relacionadas?: NotaRelacionada[];
  adjuntos?: Adjunto[];
  pdf_url?: string;
  creado?: string;
  items?: FacturaItem[];
}

export interface FacturasResponse {
  ok: boolean;
  total: number;
  pagina: number;
  facturas: Factura[];
}

export interface FacturaResponse {
  ok: boolean;
  factura: Factura;
}

export interface CompartirResponse {
  ok: boolean;
  url: string;
  expira: string;
  horas: number;
  whatsapp_url: string;
  mailto_url: string;
}

export interface AdjuntoNuevo {
  imagen_base64: string; // base64 sin el prefijo "data:...;base64,"
  categoria: CategoriaAdjunto;
  descripcion?: string;
}

export interface AdjuntoResponse {
  ok: boolean;
  mensaje?: string;
  adjunto: Adjunto;
}

export const MAX_ADJUNTOS = 5;

export const ESTADO_LABEL: Record<EstadoDgii, string> = {
  enviado: 'Enviado',
  aceptado: 'Aceptado',
  aceptado_obs: 'Aceptado con observaciones',
  rechazado: 'Rechazado',
};

export const ESTADOS: { value: '' | EstadoDgii; label: string }[] = [
  { value: '', label: 'Todos los estados' },
  { value: 'aceptado', label: ESTADO_LABEL.aceptado },
  { value: 'aceptado_obs', label: ESTADO_LABEL.aceptado_obs },
  { value: 'enviado', label: ESTADO_LABEL.enviado },
  { value: 'rechazado', label: ESTADO_LABEL.rechazado },
];

export const CATEGORIA_LABEL: Record<CategoriaAdjunto, string> = {
  recibo: 'Recibo',
  firma: 'Firma del cliente',
  foto: 'Foto',
  otro: 'Otro',
};
