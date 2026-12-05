import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ProjectSummary, ProjectsService } from '../../projects/projects.service';
import { KeyboardShortcutsService } from '../../shortcuts/keyboard-shortcuts.service';
import { CurrentUserService } from '../../user/current-user.service';
import { LogoComponent } from '../logo/logo.component';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { NavbarUserMenuComponent } from './navbar-user-menu.component';
import { ProjectSwitcherComponent } from './project-switcher.component';

/** Barra de navegación principal de la aplicación KeikakuFlow. */
@Component({
  selector: 'kf-navbar',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    LogoComponent,
    SvgIconComponent,
    ThemeToggleComponent,
    ProjectSwitcherComponent,
    NavbarUserMenuComponent,
  ],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'onWindowKeydown($event)',
  },
})
export class NavbarComponent {
  protected readonly projectsService = inject(ProjectsService);
  protected readonly userService = inject(CurrentUserService);
  protected readonly shortcutsService = inject(KeyboardShortcutsService);

  private readonly desktopSearchInput = viewChild<ElementRef<HTMLInputElement>>('desktopSearchInput');
  private readonly mobileSearchInput = viewChild<ElementRef<HTMLInputElement>>('mobileSearchInput');

  readonly homeRoute = input<string>('/');
  readonly showWordmark = input(true);

  readonly homeClick = output<void>();
  readonly projectSelect = output<ProjectSummary>();
  readonly newProjectClick = output<void>();
  readonly searchChange = output<string>();
  readonly searchSubmit = output<string>();
  readonly notificationsClick = output<void>();
  readonly calendarClick = output<void>();
  readonly accountSettingsClick = output<void>();
  readonly projectSettingsClick = output<void>();
  readonly logoutClick = output<void>();

  protected readonly searchQuery = signal('');
  protected readonly mobileSearchOpen = signal(false);

  protected onWindowKeydown(event: KeyboardEvent): void {
    if (!this.shortcutsService.matches(event, this.shortcutsService.searchShortcut())) {
      return;
    }

    event.preventDefault();
    const desktopInput = this.desktopSearchInput()?.nativeElement;
    if (desktopInput && desktopInput.offsetParent !== null) {
      desktopInput.focus();
      desktopInput.select();
      return;
    }

    this.mobileSearchOpen.set(true);
    queueMicrotask(() => {
      const mobileInput = this.mobileSearchInput()?.nativeElement;
      mobileInput?.focus();
      mobileInput?.select();
    });
  }

  protected onLogoClick(): void {
    this.projectsService.clearActiveProject();
    this.homeClick.emit();
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
    this.searchChange.emit(value);
  }

  protected onSearchSubmit(event: Event): void {
    event.preventDefault();
    this.searchSubmit.emit(this.searchQuery().trim());
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
    this.searchChange.emit('');
  }

  protected toggleMobileSearch(): void {
    this.mobileSearchOpen.update((open) => !open);
  }

  protected onAccountSettings(): void {
    this.blurActiveElement();
    this.accountSettingsClick.emit();
  }

  protected onProjectSettings(): void {
    this.blurActiveElement();
    this.projectSettingsClick.emit();
  }

  private blurActiveElement(): void {
    (document.activeElement as HTMLElement | null)?.blur();
  }
}
