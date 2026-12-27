import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/auth/auth.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { HomeHeaderComponent } from './components/home-header.component';

/** Página principal de la aplicación (/app) estructurada por bloques modulares (Bento Zen). */
@Component({
  selector: 'app-page',
  standalone: true,
  imports: [NavbarComponent, HomeHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-surface-page text-text-main flex flex-col">
      <kf-navbar
        homeRoute="/app"
        (newProjectClick)="onNewProject()"
        (logoutClick)="onLogout()"
      />

      <main class="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <kf-home-header
          (newCompanyClick)="onNewCompany()"
          (newProjectClick)="onNewProject()"
        />
      </main>
    </div>
  `,
})
export class AppPageComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  ngOnInit(): void {
    if (this.authService.token()) {
      void this.authService.fetchProfile();
      void this.authService.fetchSettings();
    }
  }

  protected onNewCompany(): void {
    // Siguiente paso: abrir modal de nueva empresa
  }

  protected onNewProject(): void {
    // Siguiente paso: abrir modal de nuevo proyecto
  }

  protected async onLogout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}
