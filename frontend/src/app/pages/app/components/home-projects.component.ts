import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';
import { ProjectSummary, ProjectsService } from '../../../shared/projects/projects.service';

/** Bloque "Mis proyectos" del inicio (Bento Zen) conectado a ProjectsService. */
@Component({
  selector: 'kf-home-projects',
  standalone: true,
  imports: [TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-4">
      <!-- Cabecera de sección -->
      <div class="flex items-center justify-between gap-2">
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
      </div>

      <!-- Error de carga -->
      @if (projectsService.errorMessage(); as errKey) {
        <div
          class="rounded-2xl border border-error/40 bg-error/10 p-4 flex items-center justify-between gap-3 text-xs text-error"
        >
          <span>{{ errKey | translate }}</span>
          <button
            type="button"
            (click)="projectsService.loadProjects()"
            class="btn btn-xs rounded-full! border border-error/40 bg-surface-card text-error"
          >
            {{ 'home.projects.retry' | translate }}
          </button>
        </div>
      }

      <!-- Estado cargando -->
      @if (projectsService.isLoading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          @for (item of [1, 2]; track item) {
            <div
              class="rounded-2xl border border-border-subtle/70 bg-surface-card p-5 space-y-3 animate-pulse"
            >
              <div class="flex items-center gap-3">
                <div class="size-10 rounded-xl bg-surface-subtle"></div>
                <div class="space-y-2 flex-1">
                  <div class="h-3.5 w-32 rounded bg-surface-subtle"></div>
                  <div class="h-2.5 w-24 rounded bg-surface-subtle"></div>
                </div>
              </div>
              <div class="h-3 w-full rounded bg-surface-subtle"></div>
              <div class="h-2 w-2/3 rounded bg-surface-subtle"></div>
            </div>
          }
        </div>
      } @else if (projectsService.projects().length === 0) {
        <!-- Estado vacío -->
        <div
          class="rounded-2xl border border-dashed border-border-subtle bg-surface-card/70 p-8 text-center flex flex-col items-center gap-3"
        >
          <div
            class="size-12 rounded-2xl bg-surface-elevated flex items-center justify-center text-brand-link"
          >
            <kf-icon name="icon-layout-grid" class="w-6 h-6" />
          </div>
          <div class="space-y-1 max-w-sm">
            <p class="text-sm font-semibold text-text-main">
              {{ 'home.projects.emptyTitle' | translate }}
            </p>
            <p class="text-xs text-text-muted">
              {{ 'home.projects.emptySubtitle' | translate }}
            </p>
          </div>
          <button
            type="button"
            (click)="newProjectClick.emit()"
            class="btn btn-sm h-9 px-4 rounded-full! bg-secondary hover:bg-brand-400 border-0 text-xs font-semibold text-white gap-1.5 mt-1"
          >
            <kf-icon name="icon-plus" class="w-3.5 h-3.5" />
            <span>{{ 'home.header.newProject' | translate }}</span>
          </button>
        </div>
      } @else {
        <!-- Cuadrícula de proyectos -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          @for (project of projectsService.projects(); track project.id) {
            <button
              type="button"
              (click)="onSelect(project)"
              class="group text-left rounded-2xl border border-border-subtle/80 bg-surface-card p-5 space-y-4 transition-all hover:border-secondary/70 hover:-translate-y-0.5 cursor-pointer"
            >
              <!-- Cabecera tarjeta -->
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  @if (project.iconUrl) {
                    <img
                      [src]="project.iconUrl"
                      [alt]="project.name"
                      class="size-10 rounded-xl object-cover shrink-0 border border-border-subtle/60"
                    />
                  } @else {
                    <span
                      class="size-10 rounded-xl bg-brand-gradient text-white font-bold text-sm inline-flex items-center justify-center shrink-0"
                    >
                      {{ initialFor(project.name) }}
                    </span>
                  }

                  <div class="min-w-0">
                    <p
                      class="text-sm font-bold text-text-main truncate group-hover:text-brand-link transition-colors"
                    >
                      {{ project.name }}
                    </p>
                    <p class="text-xs text-text-muted truncate mt-0.5">
                      {{ project.companyName || ('home.projects.personal' | translate) }}
                      ·
                      @if ((project.membersCount ?? 1) <= 1) {
                        {{ 'home.projects.onlyYou' | translate }}
                      } @else {
                        {{ 'home.projects.members' | translate: { count: project.membersCount } }}
                      }
                    </p>
                  </div>
                </div>

                @if (project.planType === 'PRO') {
                  <span
                    class="inline-flex items-center gap-1 rounded-full bg-brand-50 dark:bg-surface-elevated px-2 py-0.5 text-[10px] font-semibold text-brand-link shrink-0"
                  >
                    <kf-icon name="icon-boost" class="w-3.5 h-3.5" />
                    <span>Boost</span>
                  </span>
                }
              </div>

              <!-- Descripción opcional -->
              @if (project.description) {
                <p class="text-xs text-text-muted line-clamp-2 leading-relaxed">
                  {{ project.description }}
                </p>
              }

              <!-- Pie: canales + rol -->
              <div
                class="pt-3 border-t border-border-subtle/50 flex items-center justify-between gap-2 text-[11px] text-text-muted"
              >
                <span class="inline-flex items-center gap-1.5">
                  <kf-icon name="icon-hash" class="w-3.5 h-3.5 text-brand-link" />
                  <span>{{
                    'home.projects.channelsCount' | translate: { count: project.channelsCount ?? 0 }
                  }}</span>
                </span>

                @if (project.myRoleName) {
                  <span
                    class="rounded-full bg-surface-subtle dark:bg-surface-elevated px-2.5 py-0.5 text-[10px] font-medium text-text-main"
                  >
                    {{ project.myRoleName }}
                  </span>
                }
              </div>
            </button>
          }
        </div>
      }
    </section>
  `,
})
export class HomeProjectsComponent {
  protected readonly projectsService = inject(ProjectsService);

  readonly projectSelect = output<ProjectSummary>();
  readonly newProjectClick = output<void>();

  protected onSelect(project: ProjectSummary): void {
    this.projectsService.selectProject(project.id);
    this.projectSelect.emit(project);
  }

  protected initialFor(name: string): string {
    const trimmed = name.trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : 'P';
  }
}
