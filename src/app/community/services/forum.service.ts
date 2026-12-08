import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { CourseApiService } from '../../shared/http/course-api.service';
import type { CreateAnswerRequest } from '../models/answer.model';
import type {
  CreateQuestionRequest,
  ForumQuestionDetailResponse,
  ForumQuestionListResponse,
  ForumScope,
} from '../models/question.model';

@Injectable({ providedIn: 'root' })
export class ForumService {
  private readonly api = inject(CourseApiService);

  list(buscar = '', alcance: ForumScope = 'todos', pagina = 1): Observable<ForumQuestionListResponse> {
    const busqueda = buscar.trim();
    return this.api.request<ForumQuestionListResponse>('GET', '/foro/preguntas', {
      authorization: 'matricula',
      params: { alcance, pagina, ...(busqueda ? { buscar: busqueda } : {}) },
    });
  }

  detail(id: string): Observable<ForumQuestionDetailResponse> {
    return this.api.request<ForumQuestionDetailResponse>(
      'GET',
      `/foro/preguntas/${encodeURIComponent(id)}`,
      { authorization: 'matricula' },
    );
  }

  create(request: CreateQuestionRequest): Observable<unknown> {
    return this.api.request<unknown>('POST', '/foro/preguntas', {
      authorization: 'session',
      body: request,
    });
  }

  answer(questionId: string, request: CreateAnswerRequest): Observable<unknown> {
    return this.api.request<unknown>(
      'POST',
      `/foro/preguntas/${encodeURIComponent(questionId)}/respuestas`,
      { authorization: 'session', body: request },
    );
  }
}
