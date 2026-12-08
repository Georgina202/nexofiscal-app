import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { CommunityVideo } from '../models/video.model';
import { communityApiError } from '../services/community-api-error';
import { VideoService } from '../services/video.service';

@Injectable({ providedIn: 'root' })
export class VideoController {
  private readonly service = inject(VideoService);

  readonly videos = signal<CommunityVideo[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly empty = computed(() => !this.loading() && !this.error() && this.videos().length === 0);

  async load(force = false): Promise<void> {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      const response = await firstValueFrom(this.service.list());
      this.videos.set(response.videos ?? []);
    } catch (error) {
      this.error.set(communityApiError(error));
    } finally {
      this.loading.set(false);
    }
  }

  async find(id: string): Promise<CommunityVideo | null> {
    if (this.videos().length === 0) await this.load();
    return this.videos().find(video => video.id === id) ?? null;
  }
}
