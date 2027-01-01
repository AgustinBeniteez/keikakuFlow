import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Redirige a /login si no existe una sesión autenticada activa. */
export const AUTH_GUARD: CanActivateFn = () => {
  const AUTH_SERVICE = inject(AuthService);
  const ROUTER = inject(Router);

  if (AUTH_SERVICE.isAuthenticated()) {
    return true;
  }

  return ROUTER.createUrlTree(['/login']);
};
