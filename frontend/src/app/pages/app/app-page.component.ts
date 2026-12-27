import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/auth/auth.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ProjectSummary, ProjectsService } from '../../shared/projects/projects.service';
import { HomeHeaderComponent } from './components/home-header.component';
import { HomeProjectsComponent } from './components/home-projects.component';
import { NewProjectModalComponent } from './components/new-project-modal.component';

/** Página principal de la aplicación (/app) estructurada por bloques modulares (Bento Zen). */
@Component({
  selector: 'app-page',
  standalone: true,
  imports: [
    NavbarComponent,
    HomeHeaderComponent,
    HomeProjectsComponent,
    NewProjectModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-surface-page text-text-main flex flex-col">
      <kf-navbar
        homeRoute="/app"
        (newProjectClick)="openNewProjectModal()"
        (projectSelect)="onProjectSelect($event)"
        (logoutClick)="onLogout()"
      />

      <main class="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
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

  ngOnInit(): void {
    if (this.authService.token()) {
      void this.authService.fetchProfile();
      void this.authService.fetchSettings();
      void this.projectsService.loadProjects();
    }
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
