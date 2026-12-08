import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { CourseApiService } from '../../shared/http/course-api.service';
import type { VideoListResponse } from '../models/video.model';

@Injectable({ providedIn: 'root' })
export class VideoService {
  private readonly api = inject(CourseApiService);

  list(): Observable<VideoListResponse> {
    return this.api.request<VideoListResponse>('GET', '/videos', { authorization: 'matricula' });
  }
}
