import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouteReuseStrategy } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { courseAuthorizationInterceptor, courseErrorInterceptor } from './app/shared/http/course-api.interceptors';

bootstrapApplication(AppComponent, {
  providers: [
    provideIonicAngular(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([courseAuthorizationInterceptor, courseErrorInterceptor])),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
  ],
}).catch(console.error);
