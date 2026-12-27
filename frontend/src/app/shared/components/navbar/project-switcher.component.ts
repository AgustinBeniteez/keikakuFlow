import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ProjectSummary, ProjectsService } from '../../projects/projects.service';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

/** Rail lateral de navegación de Inicio y proyectos estilo Discord (vertical en escritorio, compacto en móvil). */
@Component({
  selector: 'kf-project-switcher',
  standalone: true,
  imports: [TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block shrink-0',
  },
  template: `
    <nav
      class="flex md:flex-col items-center gap-2 md:gap-2.5 px-3 py-2 md:px-0 md:py-4 md:w-[68px] md:min-h-[calc(100vh-4rem)] md:sticky md:top-16 md:z-30 overflow-x-auto md:overflow-visible border-b md:border-b-0 md:border-r border-border-subtle/70 bg-surface-subtle/60 dark:bg-surface-deep/70"
      [attr.aria-label]="'nav.projects' | translate"
    >
      <!-- Botón Inicio -->
      <div
        class="relative flex items-center justify-center shrink-0 md:w-full md:tooltip md:tooltip-right"
        [attr.data-tip]="'nav.home' | translate"
      >
        <span
          aria-hidden="true"
          class="hidden md:block absolute left-0 w-1 rounded-r-full bg-secondary transition-all duration-200"
          [class.h-7]="!activeProject()"
          [class.opacity-100]="!activeProject()"
          [class.h-0]="!!activeProject()"
          [class.opacity-0]="!!activeProject()"
        ></span>
        <button
          type="button"
          (click)="onHome()"
          [class]="homeButtonClasses()"
          [attr.aria-current]="!activeProject() ? 'page' : null"
          [attr.aria-label]="'nav.home' | translate"
          [title]="'nav.home' | translate"
        >
          <kf-icon name="icon-home" class="w-5 h-5" />
        </button>
      </div>

      <!-- Separador -->
      <div
        aria-hidden="true"
        class="w-px h-6 md:w-7 md:h-px bg-border-subtle/80 shrink-0"
      ></div>

      <!-- Estado de carga -->
      @if (projectsService.isLoading()) {
        <span
          class="inline-flex items-center justify-center size-11 shrink-0"
          role="status"
          [attr.aria-label]="'nav.loadingProjects' | translate"
        >
          <span class="loading loading-spinner loading-sm text-secondary"></span>
        </span>
      } @else {
        <!-- Lista de proyectos -->
        @for (project of projectsService.projects(); track project.id) {
          @let isActive = activeProject()?.id === project.id;
          <div
            class="relative flex items-center justify-center shrink-0 md:w-full md:tooltip md:tooltip-right"
            [attr.data-tip]="project.name"
          >
            <span
              aria-hidden="true"
              class="hidden md:block absolute left-0 w-1 rounded-r-full bg-secondary transition-all duration-200"
              [class.h-7]="isActive"
              [class.opacity-100]="isActive"
              [class.h-0]="!isActive"
              [class.opacity-0]="!isActive"
            ></span>
            <button
              type="button"
              (click)="onSelectProject(project)"
              [class]="projectButtonClasses(isActive)"
              [attr.aria-current]="isActive ? 'page' : null"
              [attr.aria-label]="project.name"
              [title]="project.name"
            >
              @if (project.iconUrl) {
                <img
                  [src]="project.iconUrl"
                  [alt]="project.name"
                  class="size-full object-cover"
                />
              } @else {
                <span class="text-sm font-bold select-none">
                  {{ initialFor(project.name) }}
                </span>
              }
            </button>
          </div>
        }
      }

      <!-- Botón crear nuevo proyecto -->
      <div
        class="relative flex items-center justify-center shrink-0 md:w-full md:tooltip md:tooltip-right"
        [attr.data-tip]="'nav.newProject' | translate"
      >
        <button
          type="button"
          (click)="newProjectClick.emit()"
          class="size-10 md:size-11 rounded-2xl hover:rounded-xl border border-dashed border-border-subtle hover:border-secondary bg-surface-card/70 hover:bg-secondary/15 text-text-muted hover:text-brand-link inline-flex items-center justify-center transition-all cursor-pointer"
          [attr.aria-label]="'nav.newProject' | translate"
          [title]="'nav.newProject' | translate"
        >
          <kf-icon name="icon-plus" class="w-4 h-4" />
        </button>
      </div>
    </nav>
  `,
})
export class ProjectSwitcherComponent {
  protected readonly projectsService = inject(ProjectsService);

  readonly homeClick = output<void>();
  readonly projectSelect = output<ProjectSummary>();
  readonly newProjectClick = output<void>();

  protected readonly activeProject = this.projectsService.activeProject;

  protected homeButtonClasses(): string {
    const base =
      'size-10 md:size-11 inline-flex items-center justify-center transition-all cursor-pointer';
    if (!this.activeProject()) {
      return `${base} rounded-xl bg-primary text-primary-content shadow-xs`;
    }
    return `${base} rounded-2xl hover:rounded-xl border border-border-subtle/70 bg-surface-card text-text-muted hover:text-text-main hover:border-secondary/60`;
  }

  protected projectButtonClasses(isActive: boolean): string {
    const base =
      'size-10 md:size-11 inline-flex items-center justify-center overflow-hidden transition-all cursor-pointer';
    if (isActive) {
      return `${base} rounded-xl bg-brand-gradient text-white ring-2 ring-secondary/50 shadow-xs`;
    }
    return `${base} rounded-2xl hover:rounded-xl border border-border-subtle/70 bg-surface-card text-text-main hover:border-secondary hover:bg-surface-elevated`;
  }

  protected initialFor(name: string): string {
    const trimmed = name.trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : 'P';
  }

  protected onHome(): void {
    this.projectsService.clearActiveProject();
    this.homeClick.emit();
  }

  protected onSelectProject(project: ProjectSummary): void {
    this.projectsService.selectProject(project.id);
    this.projectSelect.emit(project);
  }
}
