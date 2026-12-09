export type TasaItbis = 18 | 16 | 0;

/** 1 = producto (bien), 2 = servicio. */
export type BienServicio = 1 | 2;

/** Producto tal como lo devuelve el API (`#/components/schemas/Producto`). */
export interface Producto {
  readonly id: string;
  readonly codigo: string | null;
  readonly nombre: string;
  readonly descripcion?: string;
  readonly categoria?: string;
  /** Precio unitario sin ITBIS. */
  readonly precio: number;
  readonly tasa_itbis: TasaItbis;
  readonly precio_con_itbis: number;
  readonly unidad_medida: number;
  readonly unidad_nombre?: string;
  readonly bien_servicio: BienServicio;
  readonly tipo: 'producto' | 'servicio';
  readonly bien_servicio_nombre?: 'Producto' | 'Servicio';
  readonly imagen_url?: string | null;
  readonly activo: boolean;
  readonly creado?: string;
  readonly actualizado?: string;
}

/** Cuerpo de `POST /productos` y `PUT /productos/{id}` (`ProductoNuevo`). Obligatorios: `nombre` y `precio`. */
export interface ProductoNuevo {
  nombre: string;
  precio: number;
  codigo?: string;
  descripcion?: string;
  categoria?: string;
  tasa_itbis: TasaItbis;
  unidad_medida: number;
  bien_servicio: BienServicio;
  activo: boolean;
}

export const TASAS_ITBIS: readonly { readonly valor: TasaItbis; readonly etiqueta: string }[] = [
  { valor: 18, etiqueta: '18 %' },
  { valor: 16, etiqueta: '16 %' },
  { valor: 0, etiqueta: 'Exento (0 %)' },
];

export const TIPOS_BIEN_SERVICIO: readonly { readonly valor: BienServicio; readonly etiqueta: string }[] = [
  { valor: 1, etiqueta: 'Producto' },
  { valor: 2, etiqueta: 'Servicio' },
];

/** Unidad de medida por defecto del API (`ProductoNuevo.unidad_medida`). */
export const UNIDAD_MEDIDA_POR_DEFECTO = 47;
