/** Cliente tal como lo devuelve el API (`#/components/schemas/Cliente`). */
export interface Cliente {
  readonly id: string;
  readonly rnc: string | null;
  readonly nombre: string;
  readonly nombre_comercial?: string;
  readonly telefono?: string;
  readonly correo?: string;
  readonly direccion?: string;
  readonly municipio?: string | null;
  readonly provincia?: string | null;
  readonly latitud?: number | null;
  readonly longitud?: number | null;
  readonly notas?: string;
  readonly creado?: string;
  readonly actualizado?: string;
}

/** Cuerpo de `POST /clientes` y `PUT /clientes/{id}` (`ClienteNuevo`). Solo `nombre` es obligatorio. */
export interface ClienteNuevo {
  nombre: string;
  rnc?: string;
  nombre_comercial?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  notas?: string;
}

/** Contribuyente devuelto por `GET /rnc/{rnc}` (consulta en línea a la DGII). */
export interface Contribuyente {
  readonly rnc: string;
  readonly nombre: string;
  readonly nombre_comercial?: string;
  readonly categoria?: string;
  readonly regimen_pagos?: string;
  readonly estado?: string;
  readonly actividad_economica?: string;
  readonly facturador_electronico?: string | null;
}
