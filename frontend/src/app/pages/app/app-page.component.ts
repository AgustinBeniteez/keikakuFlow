import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/auth/auth.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { CurrentUserService } from '../../shared/user/current-user.service';

/** Página principal de la aplicación con la barra superior y comprobación básica de sesión. */
@Component({
  selector: 'app-page',
  standalone: true,
  imports: [NavbarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-surface-page text-text-main flex flex-col">
      <kf-navbar homeRoute="/app" (logoutClick)="onLogout()" />

      <main class="flex-1 p-6">
        @if (userService.user(); as current) {
          <p>Sesión iniciada: <strong>{{ current.username }}</strong> ({{ current.email }})</p>
          <button type="button" (click)="onLogout()" class="btn btn-sm mt-3">
            Cerrar sesión
          </button>
        }
      </main>
    </div>
  `,
})
export class AppPageComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  protected readonly userService = inject(CurrentUserService);

  ngOnInit(): void {
    if (this.authService.token()) {
      void this.authService.fetchProfile();
      void this.authService.fetchSettings();
    }
  }

  protected async onLogout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}
