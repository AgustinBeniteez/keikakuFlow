import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../auth/auth.service';
import { ThemeMode, ThemeService } from '../../theme/theme.service';
import { CurrentUserService } from '../../user/current-user.service';
import { LanguageSelectorComponent } from '../language-selector/language-selector.component';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

/** Avatar y menú desplegable del usuario autenticado en la barra superior. */
@Component({
  selector: 'kf-navbar-user-menu',
  standalone: true,
  imports: [TranslatePipe, LanguageSelectorComponent, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex shrink-0',
  },
  template: `
    <div class="dropdown dropdown-end">
      <button
        type="button"
        tabindex="0"
        class="btn btn-ghost btn-circle btn-sm size-9 p-0 border border-border-subtle/80 overflow-hidden"
        [attr.aria-label]="'nav.userMenu' | translate"
        [title]="'nav.userMenu' | translate"
      >
        @if (userService.user()?.avatarUrl; as avatar) {
          <img [src]="avatar" [alt]="userService.user()?.username || ''" class="size-full object-cover" />
        } @else {
          <span
            class="size-full inline-flex items-center justify-center bg-brand-gradient text-white text-xs font-bold select-none"
          >
            {{ userService.initials() }}
          </span>
        }
      </button>

      <ul
        tabindex="0"
        class="dropdown-content menu mt-2 w-64 rounded-2xl border border-border-subtle bg-surface-card p-2 shadow-lg z-50 gap-1"
      >
        @if (userService.user(); as current) {
          <li class="menu-title px-2.5 py-1.5">
            <div class="flex flex-col gap-0.5">
              <span class="text-xs font-semibold text-text-main truncate">{{ current.username }}</span>
              <span class="text-[11px] font-normal text-text-muted truncate">{{ current.email }}</span>
            </div>
          </li>
          <div class="my-0.5 border-t border-border-subtle/60"></div>
        }

        <li class="px-2 py-1.5">
          <div class="flex items-center justify-between gap-2 p-0 hover:bg-transparent active:bg-transparent cursor-default">
            <span class="text-xs font-medium text-text-muted">{{ 'nav.theme.label' | translate }}</span>
            <div
              class="inline-flex items-center rounded-full border border-border-subtle/80 bg-surface-subtle/70 dark:bg-surface-card p-0.5 text-[11px] font-semibold"
              role="group"
              [attr.aria-label]="'nav.theme.label' | translate"
            >
              @for (option of themeOptions; track option.mode) {
                <button
                  type="button"
                  (click)="setTheme(option.mode)"
                  [class]="themeButtonClasses(themeService.theme() === option.mode)"
                  [attr.aria-pressed]="themeService.theme() === option.mode"
                  [title]="option.labelKey | translate"
                >
                  <kf-icon [name]="option.icon" class="w-3.5 h-3.5 shrink-0" />
                  <span>{{ option.labelKey | translate }}</span>
                </button>
              }
            </div>
          </div>
        </li>

        <li class="px-2 py-1.5">
          <div class="flex items-center justify-between gap-2 p-0 hover:bg-transparent active:bg-transparent cursor-default">
            <span class="text-xs font-medium text-text-muted">{{ 'nav.language' | translate }}</span>
            <kf-language-selector size="sm" />
          </div>
        </li>

        <div class="my-0.5 border-t border-border-subtle/60"></div>

        <li>
          <button
            type="button"
            (click)="onAccountSettings()"
            class="flex items-center gap-2 rounded-xl text-xs font-medium text-text-main"
          >
            <kf-icon name="icon-user" class="w-4 h-4 text-text-muted" />
            <span>{{ 'nav.accountSettings' | translate }}</span>
          </button>
        </li>

        <li>
          <button
            type="button"
            (click)="onLogout()"
            class="flex items-center gap-2 rounded-xl text-xs font-medium text-error hover:bg-error/10"
          >
            <kf-icon name="icon-logout" class="w-4 h-4" />
            <span>{{ 'nav.logout' | translate }}</span>
          </button>
        </li>
      </ul>
    </div>
  `,
})
export class NavbarUserMenuComponent {
  private readonly authService = inject(AuthService);
  protected readonly userService = inject(CurrentUserService);
  protected readonly themeService = inject(ThemeService);

  protected readonly themeOptions: ReadonlyArray<{
    mode: ThemeMode;
    icon: 'icon-sun' | 'icon-moon';
    labelKey: string;
  }> = [
    { mode: 'light', icon: 'icon-sun', labelKey: 'nav.theme.light' },
    { mode: 'dark', icon: 'icon-moon', labelKey: 'nav.theme.dark' },
  ];

  readonly accountSettingsClick = output<void>();
  readonly logoutClick = output<void>();

  protected setTheme(mode: ThemeMode): void {
    this.themeService.setTheme(mode);
    this.authService.syncSettingsIfAuthenticated({ themePreference: mode });
  }

  protected themeButtonClasses(active: boolean): string {
    const state = active
      ? 'bg-surface-page dark:bg-ink-200 text-text-main shadow-2xs'
      : 'text-text-muted hover:text-text-main';
    return `inline-flex items-center gap-1 px-2 py-1 rounded-full transition-colors cursor-pointer ${state}`;
  }

  protected onAccountSettings(): void {
    this.blurActiveElement();
    this.accountSettingsClick.emit();
  }

  protected onLogout(): void {
    this.blurActiveElement();
    this.userService.clearSession();
    this.logoutClick.emit();
  }

  private blurActiveElement(): void {
    (document.activeElement as HTMLElement | null)?.blur();
  }
}
