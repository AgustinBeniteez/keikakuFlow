import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

/** Añade la cabecera Authorization: Bearer <token> en peticiones hacia la API. */
export const AUTH_INTERCEPTOR: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('http://localhost:8081/api/')) {
    return next(req);
  }

  const TOKEN = inject(AuthService).token();
  if (!TOKEN) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        Authorization: `Bearer ${TOKEN}`,
      },
    }),
  );
};
