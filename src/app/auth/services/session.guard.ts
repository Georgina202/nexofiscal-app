import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStore } from './session.store';

const CAMBIAR_CLAVE = '/auth/change-password';

/** Exige sesión. Si se entró con clave temporal, obliga a cambiarla antes de seguir. */
export const requireSession: CanActivateFn = (_route, state) => {
  const session = inject(SessionStore);
  const router = inject(Router);
  if (!session.sessionToken) {
    return router.createUrlTree(['/auth/login']);
  }
  if (session.debeCambiarClave() && !state.url.startsWith(CAMBIAR_CLAVE)) {
    return router.parseUrl(CAMBIAR_CLAVE);
  }
  return true;
};

/** Pantallas de acceso: si ya hay sesión, se va al inicio. */
export const requireGuest: CanActivateFn = () => {
  const session = inject(SessionStore);
  return session.sessionToken ? inject(Router).createUrlTree(['/dashboard']) : true;
};
