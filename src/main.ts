import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { inject, provideAppInitializer } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouteReuseStrategy } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { SessionStore } from './app/auth/services/session.store';
import { COURSE_CREDENTIALS } from './app/shared/http/course-api.config';
import { courseAuthorizationInterceptor, courseErrorInterceptor } from './app/shared/http/course-api.interceptors';

bootstrapApplication(AppComponent, {
  providers: [
    provideIonicAngular(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([courseAuthorizationInterceptor, courseErrorInterceptor])),
    { provide: COURSE_CREDENTIALS, useExisting: SessionStore },
    provideAppInitializer(() => inject(SessionStore).cargar()),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
  ],
}).catch(console.error);
