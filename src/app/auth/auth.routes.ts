import { inject } from '@angular/core';
import type { Routes } from '@angular/router';
import { requireGuest, requireSession } from './services/session.guard';
import { SessionStore } from './services/session.store';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: () => inject(SessionStore).sessionToken ? 'profile' : 'login',
  },
  {
    path: 'login',
    title: 'Iniciar sesión',
    canActivate: [requireGuest],
    loadComponent: () => import('./views/login.page').then(m => m.LoginPage),
  },
  {
    path: 'register',
    title: 'Crear cuenta',
    canActivate: [requireGuest],
    loadComponent: () => import('./views/registro.page').then(m => m.RegistroPage),
  },
  {
    path: 'recover',
    title: 'Recuperar acceso',
    canActivate: [requireGuest],
    loadComponent: () => import('./views/recuperar.page').then(m => m.RecuperarPage),
  },
  {
    path: 'change-password',
    title: 'Cambiar contraseña',
    canActivate: [requireSession],
    loadComponent: () => import('./views/cambiar-clave.page').then(m => m.CambiarClavePage),
  },
  {
    path: 'profile',
    title: 'Mi perfil',
    canActivate: [requireSession],
    loadComponent: () => import('./views/perfil.page').then(m => m.PerfilPage),
  },
];
