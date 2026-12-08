import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { NewsDetail, NewsSummary } from '../models/news.model';
import { communityApiError } from '../services/community-api-error';
import { NewsService } from '../services/news.service';

@Injectable({ providedIn: 'root' })
export class NewsController {
  private readonly service = inject(NewsService);

  readonly news = signal<NewsSummary[]>([]);
  readonly selected = signal<NewsDetail | null>(null);
  readonly loading = signal(false);
  readonly loadingDetail = signal(false);
  readonly error = signal<string | null>(null);
  readonly detailError = signal<string | null>(null);
  readonly page = signal(0);
  readonly total = signal(0);
  readonly empty = computed(() => !this.loading() && !this.error() && this.news().length === 0);
  readonly hasMore = computed(() => this.news().length < this.total());

  async load(reset = true): Promise<void> {
    if (this.loading()) return;
    if (!reset && !this.hasMore()) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      const requestedPage = reset ? 1 : this.page() + 1;
      const response = await firstValueFrom(this.service.list(requestedPage));
      const items = response.noticias ?? [];
      this.news.set(reset ? items : [...this.news(), ...items]);
      this.page.set(response.pagina || requestedPage);
      this.total.set(response.total ?? this.news().length);
    } catch (error) {
      this.error.set(communityApiError(error));
    } finally {
      this.loading.set(false);
    }
  }

  loadMore(): Promise<void> {
    return this.load(false);
  }

  async loadDetail(id: number): Promise<void> {
    this.loadingDetail.set(true);
    this.detailError.set(null);
    this.selected.set(null);
    try {
      this.selected.set(await firstValueFrom(this.service.detail(id)));
    } catch (error) {
      this.detailError.set(communityApiError(error));
    } finally {
      this.loadingDetail.set(false);
    }
  }
}
