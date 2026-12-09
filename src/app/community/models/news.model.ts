export interface NewsSummary {
  id: number;
  titulo: string;
  descripcion: string;
  imagen: string | null;
  fecha: string;
  url: string;
}

export interface NewsDetail extends NewsSummary {
  contenido: string;
}

export interface NewsListResponse {
  ok: boolean;
  total: number;
  pagina: number;
  noticias: NewsSummary[];
}
