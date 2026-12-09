/** Página de resultados ya traducida desde la respuesta del API (`total`, `pagina`, `por_pagina`). */
export interface Pagina<T> {
  readonly items: readonly T[];
  readonly total: number;
  readonly pagina: number;
  readonly porPagina: number;
}

export interface OpcionesListado {
  readonly q?: string;
  readonly pagina?: number;
  readonly porPagina?: number;
}

/** Elemento de `GET /catalogos/{nombre}`. */
export interface ItemCatalogo {
  readonly codigo: string;
  readonly nombre: string;
}
