import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../shared/auth/auth.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ProjectSwitcherComponent } from '../../shared/components/navbar/project-switcher.component';
import { SvgIconComponent } from '../../shared/components/svg-icon/svg-icon.component';
import { ProjectSummary, ProjectsService } from '../../shared/projects/projects.service';
import { ProjectSidebarComponent, WorkspaceSection } from './components/project-sidebar.component';

/** Estructura visual base del proyecto (/app/projects/:projectId) sin llamadas HTTP todavía. */
@Component({
  selector: 'app-project-workspace-page',
  standalone: true,
  imports: [
    TranslatePipe,
    NavbarComponent,
    ProjectSwitcherComponent,
    ProjectSidebarComponent,
    SvgIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="min-h-screen bg-surface-page text-text-main flex flex-col"
      (touchstart)="onTouchStart($event)"
      (touchend)="onTouchEnd($event)"
    >
      <kf-navbar
        homeRoute="/app"
        (homeClick)="onGoHome()"
        (logoutClick)="onLogout()"
      />

      <div class="flex-1 flex flex-row min-h-0 overflow-x-hidden md:overflow-x-visible">
        <kf-project-switcher
          [mobileOpen]="mobileRailOpen()"
          (homeClick)="onGoHome()"
          (projectSelect)="onSelectProject($event)"
          (closeRequest)="closeMobileRail()"
        />

        <!-- Pista deslizable en móvil (sidebar <-> contenido) y fija en escritorio -->
        <div
          class="flex-1 min-w-0 flex flex-row transition-transform duration-200 ease-out md:transform-none!"
          [style.transform]="mobileChannelOpen() ? 'translate3d(-100%, 0, 0)' : 'translate3d(0, 0, 0)'"
        >
          <div class="w-full md:w-auto shrink-0">
            <kf-project-sidebar
              [project]="currentProject()"
              [activeSection]="activeSection()"
              (sectionSelect)="onSelectSection($event)"
            />
          </div>

          <main
            class="w-full md:w-auto md:flex-1 shrink-0 min-w-0 min-h-[calc(100vh-4rem)] flex flex-col bg-surface-page"
          >
            <header
              class="h-14 px-4 sm:px-6 border-b border-border-subtle/70 bg-surface-card/70 flex items-center gap-2.5 shrink-0"
            >
              <button
                type="button"
                (click)="closeMobileChannel()"
                class="btn btn-ghost btn-circle btn-xs md:hidden text-text-muted hover:text-text-main"
                [attr.aria-label]="'workspace.backToChannels' | translate"
              >
                <kf-icon name="icon-arrow-left" class="w-4 h-4" />
              </button>

              <h1 class="text-sm sm:text-base font-bold text-text-main truncate">
                {{ headerTitle() }}
              </h1>
            </header>

            <div class="flex-1 p-4 sm:p-6 flex flex-col">
              <div
                class="flex-1 rounded-2xl border border-dashed border-border-subtle/80 bg-surface-card/40 flex items-center justify-center p-8 text-center"
              >
                <p class="text-sm font-semibold text-text-muted">
                  {{ headerTitle() }}
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  `,
})
export class ProjectWorkspacePageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly projectsService = inject(ProjectsService);

  protected readonly activeSection = signal<WorkspaceSection>('hub');
  protected readonly mobileRailOpen = signal(false);
  protected readonly mobileChannelOpen = signal(false);

  private touchStartX = 0;
  private touchStartY = 0;

  protected readonly currentProject = this.projectsService.activeProject;

  protected readonly headerTitle = computed(() => {
    if (this.activeSection() === 'calendar') {
      return 'Calendario';
    }
    return this.currentProject()?.name ?? 'Proyecto';
  });

  ngOnInit(): void {
    if (this.authService.token()) {
      void this.authService.fetchProfile();
      void this.authService.fetchSettings();
    }

    this.route.paramMap.subscribe((params) => {
      const ID = Number(params.get('projectId'));
      if (ID > 0) {
        this.projectsService.selectProject(ID);
      }
      this.activeSection.set('hub');
      this.mobileChannelOpen.set(false);
    });
  }

  protected onSelectSection(section: WorkspaceSection): void {
    this.activeSection.set(section);
    this.mobileChannelOpen.set(true);
  }

  protected closeMobileChannel(): void {
    this.mobileChannelOpen.set(false);
  }

  protected onSelectProject(project: ProjectSummary): void {
    this.mobileRailOpen.set(false);
    void this.router.navigate(['/app/projects', project.id]);
  }

  protected onGoHome(): void {
    this.projectsService.clearActiveProject();
    void this.router.navigate(['/app']);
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

    if (DX > 0) {
      if (this.mobileChannelOpen()) {
        this.mobileChannelOpen.set(false);
      } else {
        this.mobileRailOpen.set(true);
      }
    } else {
      if (this.mobileRailOpen()) {
        this.mobileRailOpen.set(false);
      } else {
        this.mobileChannelOpen.set(true);
      }
    }
  }

  protected async onLogout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}
