import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ProjectSummary, ProjectsService } from '../../../shared/projects/projects.service';

/** Bloque visual "Mis proyectos" del inicio (estructura base sin conexión aún al backend). */
@Component({
  selector: 'kf-home-projects',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <h2 class="text-sm sm:text-base font-bold text-text-main">
          {{ 'home.projects.title' | translate }}
        </h2>
        <span
          class="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-surface-elevated text-[11px] font-semibold text-brand-link"
        >
          {{ projectsService.projects().length }}
        </span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        @for (project of projectsService.projects(); track project.id) {
          <button
            type="button"
            (click)="onSelect(project)"
            class="group text-left rounded-2xl border border-border-subtle/80 bg-surface-card p-5 space-y-3 transition-all hover:border-secondary/70 cursor-pointer"
          >
            <div class="flex items-center gap-3 min-w-0">
              <span
                class="size-10 rounded-xl bg-brand-gradient text-white font-bold text-sm inline-flex items-center justify-center shrink-0"
              >
                {{ initialFor(project.name) }}
              </span>

              <div class="min-w-0">
                <p
                  class="text-sm font-bold text-text-main truncate group-hover:text-brand-link transition-colors"
                >
                  {{ project.name }}
                </p>
                <p class="text-xs text-text-muted truncate">
                  {{ project.companyName || ('home.projects.personal' | translate) }}
                </p>
              </div>
            </div>

            @if (project.description) {
              <p class="text-xs text-text-muted line-clamp-2">
                {{ project.description }}
              </p>
            }
          </button>
        }
      </div>
    </section>
  `,
})
export class HomeProjectsComponent {
  protected readonly projectsService = inject(ProjectsService);

  readonly projectSelect = output<ProjectSummary>();

  protected onSelect(project: ProjectSummary): void {
    this.projectsService.selectProject(project.id);
    this.projectSelect.emit(project);
  }

  protected initialFor(name: string): string {
    const trimmed = name.trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : 'P';
  }
}
