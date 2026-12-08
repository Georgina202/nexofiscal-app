import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { conRegreso, destinoSeguro } from './return-url';
import { SessionStore } from './session.store';

const CAMBIAR_CLAVE = '/auth/change-password';

/**
 * Exige sesión y conserva la ruta pedida en `returnUrl`.
 * Si se entró con clave temporal, obliga a cambiarla antes de seguir.
 */
export const requireSession: CanActivateFn = (_route, state) => {
  const session = inject(SessionStore);
  const router = inject(Router);
  if (!session.sessionToken) {
    return router.createUrlTree(['/auth/login'], { queryParams: conRegreso(state.url) });
  }
  if (session.debeCambiarClave() && !state.url.startsWith(CAMBIAR_CLAVE)) {
    return router.createUrlTree([CAMBIAR_CLAVE], { queryParams: conRegreso(state.url) });
  }
  return true;
};

/** Pantallas de acceso: si ya hay sesión, se va al destino pedido o al inicio. */
export const requireGuest: CanActivateFn = route => {
  const session = inject(SessionStore);
  return session.sessionToken
    ? inject(Router).parseUrl(destinoSeguro(route.queryParamMap.get('returnUrl')))
    : true;
};
