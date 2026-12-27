import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/auth/auth.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ProjectSwitcherComponent } from '../../shared/components/navbar/project-switcher.component';
import { ProjectSummary, ProjectsService } from '../../shared/projects/projects.service';
import { HomeHeaderComponent } from './components/home-header.component';
import { HomeProjectsComponent } from './components/home-projects.component';
import { NewProjectModalComponent } from './components/new-project-modal.component';

/** Página principal de la aplicación (/app) estructurada con rail izquierdo estilo Discord + Bento Zen. */
@Component({
  selector: 'app-page',
  standalone: true,
  imports: [
    NavbarComponent,
    ProjectSwitcherComponent,
    HomeHeaderComponent,
    HomeProjectsComponent,
    NewProjectModalComponent,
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
          (newProjectClick)="openNewProjectModal()"
          (closeRequest)="closeMobileRail()"
        />

        <main
          class="flex-1 min-w-0 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8"
        >
          <kf-home-header
            (newCompanyClick)="onNewCompany()"
            (newProjectClick)="openNewProjectModal()"
          />

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-8 space-y-6">
              <kf-home-projects
                (projectSelect)="onProjectSelect($event)"
                (newProjectClick)="openNewProjectModal()"
              />
            </div>
          </div>
        </main>
      </div>

      @if (showNewProjectModal()) {
        <kf-new-project-modal
          (closed)="closeNewProjectModal()"
          (created)="onProjectCreated($event)"
        />
      }
    </div>
  `,
})
export class AppPageComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly projectsService = inject(ProjectsService);

  protected readonly showNewProjectModal = signal(false);
  protected readonly mobileRailOpen = signal(false);

  private touchStartX = 0;
  private touchStartY = 0;

  ngOnInit(): void {
    if (this.authService.token()) {
      void this.authService.fetchProfile();
      void this.authService.fetchSettings();
      void this.projectsService.loadProjects();
    }
  }

  protected onTouchStart(event: TouchEvent): void {
    if (event.changedTouches.length === 0) {
      return;
    }
    this.touchStartX = event.changedTouches[0].clientX;
    this.touchStartY = event.changedTouches[0].clientY;
  }

  protected onTouchEnd(event: TouchEvent): void {
    if (typeof window === 'undefined' || window.innerWidth >= 768 || event.changedTouches.length === 0) {
      return;
    }

    const dx = event.changedTouches[0].clientX - this.touchStartX;
    const dy = event.changedTouches[0].clientY - this.touchStartY;

    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.2) {
      return;
    }

    if (dx > 0) {
      // Deslizar hacia la derecha -> abrir rail de proyectos
      this.mobileRailOpen.set(true);
    } else {
      // Deslizar hacia la izquierda -> cerrar rail (y en el futuro abrir panel derecho)
      this.mobileRailOpen.set(false);
    }
  }

  protected closeMobileRail(): void {
    this.mobileRailOpen.set(false);
  }

  protected openNewProjectModal(): void {
    this.showNewProjectModal.set(true);
  }

  protected closeNewProjectModal(): void {
    this.showNewProjectModal.set(false);
  }

  protected onProjectCreated(project: ProjectSummary): void {
    this.showNewProjectModal.set(false);
    this.projectsService.selectProject(project.id);
  }

  protected onProjectSelect(project: ProjectSummary): void {
    this.projectsService.selectProject(project.id);
  }

  protected onNewCompany(): void {
    // Siguiente paso: modal de nueva empresa
  }

  protected async onLogout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}
