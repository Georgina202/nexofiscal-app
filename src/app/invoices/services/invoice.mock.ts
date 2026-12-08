import { Adjunto, AdjuntoNuevo, CompartirResponse, Factura, FacturasResponse } from '../models/invoice.model';

// Ponlo en true SOLO para desarrollar sin sesión. Debe estar en false al hacer commit.
export const USE_MOCK = false;

const FACTURAS: Factura[] = [
  {
    id: 'm1', tipo_ecf: '31', tipo_nombre: 'Factura de Crédito Fiscal Electrónica', ncf: 'E310000000001',
    fecha_emision: '2026-12-01', receptor: { rnc: '131880681', razon_social: 'EMPRESA EJEMPLO SRL', direccion: 'Av. 27 de Febrero, Santo Domingo' },
    subtotal: 5000, total_itbis: 900, total: 5900, estado_dgii: 'aceptado', mensaje_dgii: 'Aceptado por la DGII.',
    ubicacion: { latitud: 18.4861, longitud: -69.9312 }, referencia: null, anulada: false, saldo: 4720,
    notas_relacionadas: [{ id: 'm3', tipo_ecf: '34', ncf: 'E340000000003', total: 1180, estado_dgii: 'aceptado_obs' }],
    items: [{ linea: 1, descripcion: 'Servicio de desarrollo móvil', cantidad: 1, precio_unitario: 5000, descuento: 0, tasa_itbis: 18, itbis: 900, subtotal: 5000 }],
    adjuntos: [], creado: '2026-12-01T14:00:00Z',
  },
  {
    id: 'm2', tipo_ecf: '32', tipo_nombre: 'Factura de Consumo Electrónica', ncf: 'E320000000002',
    fecha_emision: '2026-12-02', receptor: { razon_social: 'Consumidor final' },
    subtotal: 125, total_itbis: 18, total: 143, estado_dgii: 'enviado',
    ubicacion: { latitud: 19.4517, longitud: -70.697 }, referencia: null, anulada: false,
    items: [
      { linea: 1, descripcion: 'Refresco', cantidad: 2, precio_unitario: 50, descuento: 0, tasa_itbis: 18, itbis: 18, subtotal: 100 },
      { linea: 2, descripcion: 'Pan', cantidad: 1, precio_unitario: 25, descuento: 0, tasa_itbis: 0, itbis: 0, subtotal: 25 },
    ],
    adjuntos: [], creado: '2026-12-02T15:30:00Z',
  },
  {
    id: 'm3', tipo_ecf: '34', tipo_nombre: 'Nota de Crédito Electrónica', ncf: 'E340000000003',
    fecha_emision: '2026-12-03', receptor: { rnc: '131880681', razon_social: 'EMPRESA EJEMPLO SRL' },
    subtotal: 1000, total_itbis: 180, total: 1180, estado_dgii: 'aceptado_obs',
    mensaje_dgii: 'Aceptado condicional: revisar la fecha de referencia.',
    ubicacion: { latitud: 18.4861, longitud: -69.9312 },
    referencia: { factura_id: 'm1', ncf: 'E310000000001', codigo: 3, codigo_nombre: 'Corrección de montos' },
    anulada: false,
    items: [{ linea: 1, descripcion: 'Devolución de servicio', cantidad: 1, precio_unitario: 1000, descuento: 0, tasa_itbis: 18, itbis: 180, subtotal: 1000 }],
    adjuntos: [], creado: '2026-12-03T16:00:00Z',
  },
  {
    id: 'm4', tipo_ecf: '31', tipo_nombre: 'Factura de Crédito Fiscal Electrónica', ncf: 'E310000000004',
    fecha_emision: '2026-12-04', receptor: { rnc: '401000000', razon_social: 'MINISTERIO DE EJEMPLO' },
    subtotal: 3000, total_itbis: 540, total: 3540, estado_dgii: 'rechazado', mensaje_dgii: 'Rechazada: el RNC del comprador no está activo.',
    referencia: null, anulada: false,
    items: [{ linea: 1, descripcion: 'Mantenimiento de equipos', cantidad: 1, precio_unitario: 3000, descuento: 0, tasa_itbis: 18, itbis: 540, subtotal: 3000 }],
    adjuntos: [], creado: '2026-12-04T10:00:00Z',
  },
];

let store: Factura[] = FACTURAS.map((f) => ({ ...f, adjuntos: [...(f.adjuntos ?? [])] }));

export function mockList(): FacturasResponse {
  return { ok: true, total: store.length, pagina: 1, facturas: store };
}

export function mockGet(id: string): Factura | undefined {
  return store.find((f) => f.id === id);
}

export const MOCK_COMPARTIR: CompartirResponse = {
  ok: true,
  url: 'https://example.com/factura-demo.pdf',
  expira: '2026-12-31T00:00:00Z',
  horas: 24,
  whatsapp_url: 'https://wa.me/?text=Factura%20de%20prueba',
  mailto_url: 'mailto:?subject=Factura%20de%20prueba',
};

export function mockAddAttachment(id: string, body: AdjuntoNuevo): Adjunto {
  const factura = mockGet(id);
  if (!factura) throw new Error('Factura no encontrada.');
  if ((factura.adjuntos?.length ?? 0) >= 5) throw new Error('La factura ya tiene 5 adjuntos.');
  const mime = body.categoria === 'firma' ? 'image/png' : 'image/jpeg';
  const adjunto: Adjunto = {
    id: `a${Date.now()}`,
    categoria: body.categoria,
    descripcion: body.descripcion,
    url: `data:${mime};base64,${body.imagen_base64}`,
    mime,
  };
  factura.adjuntos = [...(factura.adjuntos ?? []), adjunto];
  return adjunto;
}

export function mockDeleteAttachment(id: string, adjuntoId: string): void {
  const factura = mockGet(id);
  if (factura) factura.adjuntos = (factura.adjuntos ?? []).filter((a) => a.id !== adjuntoId);
}
