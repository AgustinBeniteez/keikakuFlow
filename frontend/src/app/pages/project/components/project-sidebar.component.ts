import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';
import { ProjectSummary } from '../../../shared/projects/projects.service';

export type WorkspaceSection = 'hub' | 'calendar';

/** Barra lateral base del proyecto (banner, Hub, Calendario y espacio para categorías/canales). */
@Component({
  selector: 'kf-project-sidebar',
  standalone: true,
  imports: [TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block shrink-0',
  },
  template: `
    <aside
      class="w-full md:w-64 lg:w-68 min-h-[calc(100vh-4rem)] h-full border-r border-border-subtle/70 bg-surface-subtle/50 dark:bg-surface-subtle/80 p-3 flex flex-col gap-3"
    >
      <!-- Cabecera del proyecto: Banner + Avatar + Nombre -->
      <div class="relative rounded-2xl overflow-hidden border border-border-subtle/70 bg-surface-card">
        <div class="h-24 w-full relative overflow-hidden">
          <div class="size-full bg-brand-gradient opacity-80"></div>
          <div class="absolute inset-0 bg-linear-to-t from-black/55 via-black/15 to-transparent"></div>
        </div>

        <div class="relative -mt-6 px-3 pb-3 flex items-center gap-2">
          <span
            class="size-8 rounded-full bg-surface-deep text-white text-xs font-bold inline-flex items-center justify-center border-2 border-surface-card shrink-0"
          >
            {{ initialFor(project()?.name ?? 'P') }}
          </span>

          <span
            class="inline-flex items-center px-3 py-1 rounded-full bg-primary text-primary-content text-xs font-bold truncate max-w-full shadow-xs"
          >
            # {{ project()?.name ?? 'Proyecto' }}
          </span>
        </div>
      </div>

      <!-- Accesos rápidos: Hub y Calendario -->
      <div class="flex flex-col gap-1.5">
        <button
          type="button"
          (click)="sectionSelect.emit('hub')"
          [class]="sectionButtonClasses(activeSection() === 'hub')"
        >
          <span class="inline-flex items-center gap-2 min-w-0">
            <kf-icon name="icon-layout-grid" class="w-4 h-4 shrink-0" />
            <span class="truncate">{{ 'workspace.sidebar.hub' | translate }}</span>
          </span>
          <span class="text-[10px] opacity-75 shrink-0">
            {{ 'workspace.sidebar.summary' | translate }}
          </span>
        </button>

        <button
          type="button"
          (click)="sectionSelect.emit('calendar')"
          [class]="sectionButtonClasses(activeSection() === 'calendar')"
        >
          <span class="inline-flex items-center gap-2 min-w-0">
            <kf-icon name="icon-calendar" class="w-4 h-4 shrink-0" />
            <span class="truncate">{{ 'workspace.sidebar.calendar' | translate }}</span>
          </span>
        </button>
      </div>

      <!-- Zona base de categorías y canales -->
      <div class="flex-1 flex flex-col gap-3 pt-1">
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="flex-1 btn btn-xs h-8 rounded-xl! border border-dashed border-border-subtle hover:border-secondary bg-surface-card/60 hover:bg-surface-card text-[11px] font-semibold text-text-muted hover:text-text-main gap-1"
          >
            <kf-icon name="icon-plus" class="w-3.5 h-3.5" />
            <span>{{ 'workspace.sidebar.newCategory' | translate }}</span>
          </button>

          <button
            type="button"
            class="flex-1 btn btn-xs h-8 rounded-xl! border border-dashed border-border-subtle hover:border-secondary bg-surface-card/60 hover:bg-surface-card text-[11px] font-semibold text-text-muted hover:text-text-main gap-1"
          >
            <kf-icon name="icon-plus" class="w-3.5 h-3.5" />
            <span>{{ 'workspace.sidebar.newChannel' | translate }}</span>
          </button>
        </div>

        <p class="px-2 py-4 text-center text-xs text-text-muted">
          {{ 'workspace.sidebar.emptyCategories' | translate }}
        </p>
      </div>
    </aside>
  `,
})
export class ProjectSidebarComponent {
  readonly project = input<ProjectSummary | null>(null);
  readonly activeSection = input<WorkspaceSection>('hub');

  readonly sectionSelect = output<WorkspaceSection>();

  protected sectionButtonClasses(active: boolean): string {
    const BASE =
      'w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer';
    if (active) {
      return `${BASE} border-secondary/60 bg-surface-card text-text-main shadow-2xs`;
    }
    return `${BASE} border-border-subtle/70 bg-surface-card/70 text-text-muted hover:text-text-main hover:bg-surface-card`;
  }

  protected initialFor(name: string): string {
    const TRIMMED = name.trim();
    return TRIMMED ? TRIMMED.charAt(0).toUpperCase() : 'P';
  }
}
