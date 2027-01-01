import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/auth/auth.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ProjectSwitcherComponent } from '../../shared/components/navbar/project-switcher.component';
import { ProjectSummary, ProjectsService } from '../../shared/projects/projects.service';
import { HomeHeaderComponent } from './components/home-header.component';
import { HomeProjectsComponent } from './components/home-projects.component';

/** Página principal de la aplicación (/app): estructura visual base con rail izquierdo + Bento Zen. */
@Component({
  selector: 'app-page',
  standalone: true,
  imports: [
    NavbarComponent,
    ProjectSwitcherComponent,
    HomeHeaderComponent,
    HomeProjectsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="min-h-screen bg-surface-page text-text-main flex flex-col"
      (touchstart)="onTouchStart($event)"
      (touchend)="onTouchEnd($event)"
    >
      <kf-navbar homeRoute="/app" (logoutClick)="onLogout()" />

      <div class="flex-1 flex flex-col md:flex-row min-h-0">
        <kf-project-switcher
          [mobileOpen]="mobileRailOpen()"
          (projectSelect)="onProjectSelect($event)"
          (closeRequest)="closeMobileRail()"
        />

        <main
          class="flex-1 min-w-0 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8"
        >
          <kf-home-header />

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-8">
              <kf-home-projects (projectSelect)="onProjectSelect($event)" />
            </div>
          </div>
        </main>
      </div>
    </div>
  `,
})
export class AppPageComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly projectsService = inject(ProjectsService);

  protected readonly mobileRailOpen = signal(false);
  private touchStartX = 0;
  private touchStartY = 0;

  ngOnInit(): void {
    this.projectsService.clearActiveProject();
    if (this.authService.token()) {
      void this.authService.fetchProfile();
      void this.authService.fetchSettings();
    }
  }

  protected onProjectSelect(project: ProjectSummary): void {
    this.projectsService.selectProject(project.id);
    void this.router.navigate(['/app/projects', project.id]);
  }

  protected closeMobileRail(): void {
    this.mobileRailOpen.set(false);
  }

  protected onTouchStart(event: TouchEvent): void {
    if (event.changedTouches.length === 0) return;
    this.touchStartX = event.changedTouches[0].clientX;
    this.touchStartY = event.changedTouches[0].clientY;
  }

  protected onTouchEnd(event: TouchEvent): void {
    if (typeof window === 'undefined' || window.innerWidth >= 768 || event.changedTouches.length === 0) {
      return;
    }
    const DX = event.changedTouches[0].clientX - this.touchStartX;
    const DY = event.changedTouches[0].clientY - this.touchStartY;
    if (Math.abs(DX) < 50 || Math.abs(DX) < Math.abs(DY) * 1.2) return;

    this.mobileRailOpen.set(DX > 0);
  }

  protected async onLogout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}
