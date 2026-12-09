import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();

  const isApi = req.url === '/api' || req.url.startsWith('/api/');

  const authed =
    token &&
    isApi &&
    !req.url.startsWith('/api/auth/login') &&
    !req.url.startsWith('/api/auth/parivesh');

  // Common backend URL from environment.ts
  const apiUrl = isApi
    ? `${environment.apiUrl}${req.url.substring(4)}`
    : req.url;

  const r = req.clone({
    url: apiUrl,
    ...(authed
      ? { setHeaders: { Authorization: `Bearer ${token}` } }
      : {})
  });

  return next(r).pipe(
    catchError((e: HttpErrorResponse) => {
      if (e.status === 401 && authed) auth.logout();
      return throwError(() => e);
    })
  );
};

export function errorMessage(e: any): string {
  if (!e) return 'Unknown error';

  if (e instanceof HttpErrorResponse) {
    if (e.status === 0)
      return 'Network unavailable - you appear to be offline.';

    const b = e.error;

    if (b && typeof b === 'object' && (b.message || b.error))
      return b.message || b.error;

    if (typeof b === 'string' && b.length < 300) {
      try {
        const j = JSON.parse(b);
        return j.message || b;
      } catch {
        return b;
      }
    }

    return `${e.status} ${e.statusText}`;
  }

  return e.message || String(e);
}