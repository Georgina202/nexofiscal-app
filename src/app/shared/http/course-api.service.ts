import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { COURSE_API_URL, COURSE_AUTHORIZATION, CourseAuthorization } from './course-api.config';

interface CourseRequestOptions {
  authorization?: CourseAuthorization;
  body?: unknown;
  params?: Record<string, string | number | boolean>;
}

@Injectable({ providedIn: 'root' })
export class CourseApiService {
  private readonly http = inject(HttpClient);

  request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: `/${string}`,
    options: CourseRequestOptions = {},
  ): Observable<T> {
    return this.http.request<T>(method, COURSE_API_URL + path, {
      body: options.body,
      params: options.params,
      context: new HttpContext().set(COURSE_AUTHORIZATION, options.authorization ?? 'session'),
      timeout: 15_000,
    });
  }
}
