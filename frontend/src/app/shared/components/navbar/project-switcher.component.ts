import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ProjectSummary, ProjectsService } from '../../projects/projects.service';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

const MAX_INLINE_PROJECTS = 4;

/** Selector rápido de Inicio y proyectos activos en forma de píldora. */
@Component({
  selector: 'kf-project-switcher',
  standalone: true,
  imports: [TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex items-center min-w-0',
  },
  template: `
    <div
      class="inline-flex items-center gap-1 rounded-full border border-border-subtle/80 bg-surface-subtle/80 dark:bg-surface-card p-1 max-w-full"
    >
      <!-- Botón Inicio -->
      <button
        type="button"
        (click)="onHome()"
        [class]="homeButtonClasses()"
        [attr.aria-current]="!activeProject() ? 'page' : null"
        [attr.aria-label]="'nav.home' | translate"
        [title]="'nav.home' | translate"
      >
        <kf-icon name="icon-home" class="w-4 h-4 shrink-0" />
        @if (!activeProject()) {
          <span class="hidden sm:inline text-xs font-semibold truncate">
            {{ 'nav.home' | translate }}
          </span>
        }
      </button>

      <!-- Estado de carga -->
      @if (projectsService.isLoading()) {
        <span
          class="inline-flex items-center justify-center size-7 px-1"
          role="status"
          [attr.aria-label]="'nav.loadingProjects' | translate"
        >
          <span class="loading loading-spinner loading-xs text-secondary"></span>
        </span>
      } @else {
        <!-- Proyecto activo expandido -->
        @if (activeProject(); as active) {
          <button
            type="button"
            (click)="onSelectProject(active)"
            class="btn btn-primary btn-xs h-7 px-2.5 rounded-full! gap-1.5 max-w-[130px] sm:max-w-[180px] border-0"
            aria-current="page"
            [title]="active.name"
          >
            <img
              [src]="active.iconUrl || 'assets/default-project.svg'"
              alt=""
              aria-hidden="true"
              class="size-4 rounded-full object-cover shrink-0 bg-base-100"
            />
            <span class="text-xs font-semibold truncate">{{ active.name }}</span>
          </button>
        }

        <!-- Accesos rápidos a otros proyectos (desktop/tablet) -->
        @for (project of quickProjects(); track project.id) {
          <button
            type="button"
            (click)="onSelectProject(project)"
            class="btn btn-ghost btn-circle btn-xs size-7 hidden sm:inline-flex p-0 overflow-hidden border border-border-subtle/70 bg-surface-card hover:border-secondary"
            [title]="project.name"
            [attr.aria-label]="project.name"
          >
            <img
              [src]="project.iconUrl || 'assets/default-project.svg'"
              [alt]="project.name"
              class="size-full object-cover"
            />
          </button>
        }

        <!-- Desplegable cuando hay proyectos en móvil o más de MAX_INLINE_PROJECTS -->
        @if (hasDropdownProjects()) {
          <div class="dropdown dropdown-bottom">
            <button
              type="button"
              tabindex="0"
              class="btn btn-ghost btn-circle btn-xs size-7 text-text-muted hover:text-text-main"
              [attr.aria-label]="'nav.projects' | translate"
              [title]="'nav.projects' | translate"
            >
              <kf-icon name="icon-chevron-down" class="w-3.5 h-3.5" />
            </button>
            <ul
              tabindex="0"
              class="dropdown-content menu mt-2 w-56 rounded-2xl border border-border-subtle bg-surface-card p-1.5 shadow-lg z-50"
            >
              <li class="menu-title px-2 py-1 text-[11px] uppercase tracking-wide text-text-muted">
                {{ 'nav.projects' | translate }}
              </li>
              @for (project of projectsService.projects(); track project.id) {
                <li>
                  <button
                    type="button"
                    (click)="onSelectProject(project); blurActiveElement()"
                    [class.active]="activeProject()?.id === project.id"
                    class="flex items-center gap-2 rounded-xl text-xs font-medium"
                  >
                    <img
                      [src]="project.iconUrl || 'assets/default-project.svg'"
                      alt=""
                      aria-hidden="true"
                      class="size-5 rounded-full object-cover shrink-0"
                    />
                    <span class="truncate">{{ project.name }}</span>
                  </button>
                </li>
              }
            </ul>
          </div>
        }
      }

      <!-- Botón crear nuevo proyecto -->
      <button
        type="button"
        (click)="newProjectClick.emit()"
        class="btn btn-ghost btn-circle btn-xs size-7 text-text-muted hover:text-text-main hover:bg-surface-card"
        [attr.aria-label]="'nav.newProject' | translate"
        [title]="'nav.newProject' | translate"
      >
        <kf-icon name="icon-plus" class="w-3.5 h-3.5" />
      </button>
    </div>
  `,
})
export class ProjectSwitcherComponent {
  protected readonly projectsService = inject(ProjectsService);

  readonly homeClick = output<void>();
  readonly projectSelect = output<ProjectSummary>();
  readonly newProjectClick = output<void>();

  protected readonly activeProject = this.projectsService.activeProject;

  protected readonly quickProjects = computed(() => {
    const activeId = this.projectsService.activeProjectId();
    return this.projectsService
      .projects()
      .filter((project) => project.id !== activeId)
      .slice(0, MAX_INLINE_PROJECTS);
  });

  protected readonly hasDropdownProjects = computed(() => {
    const total = this.projectsService.projects().length;
    return total > 0;
  });

  protected homeButtonClasses(): string {
    if (!this.activeProject()) {
      return 'btn btn-primary btn-xs h-7 px-2.5 rounded-full! gap-1.5 border-0';
    }
    return 'btn btn-ghost btn-circle btn-xs size-7 text-text-muted hover:text-text-main hover:bg-surface-card';
  }

  protected onHome(): void {
    this.projectsService.clearActiveProject();
    this.homeClick.emit();
  }

  protected onSelectProject(project: ProjectSummary): void {
    this.projectsService.selectProject(project.id);
    this.projectSelect.emit(project);
  }

  protected blurActiveElement(): void {
    (document.activeElement as HTMLElement | null)?.blur();
  }
}
