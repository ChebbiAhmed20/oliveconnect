import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.user();
  if (!user || !auth.token) {
    return router.createUrlTree(['/auth/login']);
  }
  const allowed = (route.data?.['roles'] as string[] | undefined) ?? [];
  if (allowed.length === 0 || auth.hasAnyRole(allowed)) {
    return true;
  }
  return router.createUrlTree(['/map']);
};
