import { inject } from '@angular/core';
import { CanActivateFn, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRole = route.data['role'];
  const user = authService.getCurrentUser();

  if (user && user.role === expectedRole) {
    return true;
  }

  // Role-specific redirect
  const roleDashboards: Record<string, string> = {
    'admin': '/admin/admin-dashboard',
    'freelancer': '/freelancer/freelancer-dashboard',
    'client': '/client/client-dashboard'
  };
  const dashboard = roleDashboards[user?.role || expectedRole] || '/home';
  router.navigate([dashboard]);
  return false;
};