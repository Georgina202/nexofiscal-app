import type { ForumAnswer } from './answer.model';

export interface ForumQuestion {
  id: string;
  titulo: string;
  contenido: string;
  autor: string;
  matricula: string;
  usuario_id: string;
  total_respuestas: number;
  creado: string;
  respuestas?: ForumAnswer[];
}

export interface ForumQuestionListResponse {
  ok: boolean;
  total: number;
  preguntas: ForumQuestion[];
}

export interface ForumQuestionDetailResponse {
  ok: boolean;
  pregunta: ForumQuestion;
}

export interface CreateQuestionRequest {
  titulo: string;
  contenido: string;
}

export type ForumScope = 'todos' | 'matricula';
