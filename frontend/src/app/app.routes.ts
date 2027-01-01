import { Routes } from '@angular/router';
import { AUTH_GUARD } from './shared/auth/auth.guard';

export const ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/landing/landing.component').then((m) => m.LandingComponent),
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'subscription',
    loadComponent: () =>
      import('./pages/subscription/subscription-page.component').then(
        (m) => m.SubscriptionPageComponent,
      ),
  },
  {
    path: 'app',
    canActivate: [AUTH_GUARD],
    loadComponent: () =>
      import('./pages/app/app-page.component').then((m) => m.AppPageComponent),
  },
  {
    path: 'app/projects/:projectId',
    canActivate: [AUTH_GUARD],
    loadComponent: () =>
      import('./pages/project/project-workspace-page.component').then(
        (m) => m.ProjectWorkspacePageComponent,
      ),
  },
  {
    path: 'settings',
    canActivate: [AUTH_GUARD],
    loadComponent: () =>
      import('./pages/settings/settings-page.component').then((m) => m.SettingsPageComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
