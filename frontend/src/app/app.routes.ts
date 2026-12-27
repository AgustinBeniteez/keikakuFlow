import { Routes } from '@angular/router';
import { authGuard } from './shared/auth/auth.guard';

export const routes: Routes = [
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
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/app/app-page.component').then((m) => m.AppPageComponent),
  },
  {
    path: 'settings',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/settings/settings-page.component').then((m) => m.SettingsPageComponent),
  },
  {
    path: 'excalidraw-test',
    loadComponent: () =>
      import('./pages/excalidraw-test/excalidraw-test-page.component').then(
        (m) => m.ExcalidrawTestPageComponent,
      ),
  },
  {
    path: 'canvas',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/canvas/canvas-page.component').then((m) => m.CanvasPageComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
