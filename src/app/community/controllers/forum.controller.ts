import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { CreateAnswerRequest } from '../models/answer.model';
import type {
  CreateQuestionRequest,
  ForumQuestion,
  ForumScope,
} from '../models/question.model';
import { communityApiError } from '../services/community-api-error';
import { ForumService } from '../services/forum.service';

@Injectable({ providedIn: 'root' })
export class ForumController {
  private readonly service = inject(ForumService);

  readonly questions = signal<ForumQuestion[]>([]);
  readonly selected = signal<ForumQuestion | null>(null);
  readonly loading = signal(false);
  readonly loadingDetail = signal(false);
  readonly publishing = signal(false);
  readonly error = signal<string | null>(null);
  readonly detailError = signal<string | null>(null);
  readonly publishError = signal<string | null>(null);
  readonly search = signal('');
  readonly scope = signal<ForumScope>('todos');
  readonly page = signal(0);
  readonly total = signal(0);
  readonly empty = computed(() => !this.loading() && !this.error() && this.questions().length === 0);
  readonly hasMore = computed(() => this.questions().length < this.total());

  async load(reset = true): Promise<void> {
    if (this.loading()) return;
    if (!reset && !this.hasMore()) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      const requestedPage = reset ? 1 : this.page() + 1;
      const response = await firstValueFrom(
        this.service.list(this.search(), this.scope(), requestedPage),
      );
      const items = response.preguntas ?? [];
      this.questions.set(reset ? items : [...this.questions(), ...items]);
      this.page.set(requestedPage);
      this.total.set(response.total ?? this.questions().length);
    } catch (error) {
      this.error.set(communityApiError(error));
    } finally {
      this.loading.set(false);
    }
  }

  loadMore(): Promise<void> {
    return this.load(false);
  }

  async loadDetail(id: string): Promise<void> {
    this.loadingDetail.set(true);
    this.detailError.set(null);
    this.selected.set(null);
    try {
      const response = await firstValueFrom(this.service.detail(id));
      this.selected.set(response.pregunta);
    } catch (error) {
      this.detailError.set(communityApiError(error));
    } finally {
      this.loadingDetail.set(false);
    }
  }

  async create(request: CreateQuestionRequest): Promise<boolean> {
    if (this.publishing()) return false;
    this.publishing.set(true);
    this.publishError.set(null);
    try {
      await firstValueFrom(this.service.create(request));
      await this.load(true);
      return true;
    } catch (error) {
      this.publishError.set(communityApiError(error));
      return false;
    } finally {
      this.publishing.set(false);
    }
  }

  async answer(questionId: string, request: CreateAnswerRequest): Promise<boolean> {
    if (this.publishing()) return false;
    this.publishing.set(true);
    this.publishError.set(null);
    try {
      await firstValueFrom(this.service.answer(questionId, request));
      await this.loadDetail(questionId);
      return true;
    } catch (error) {
      this.publishError.set(communityApiError(error));
      return false;
    } finally {
      this.publishing.set(false);
    }
  }
}
