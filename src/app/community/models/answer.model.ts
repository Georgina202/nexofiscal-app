export interface ForumAnswer {
  id: string;
  contenido: string;
  autor: string;
  matricula: string;
  usuario_id: string;
  creado: string;
}

export interface CreateAnswerRequest {
  contenido: string;
}
