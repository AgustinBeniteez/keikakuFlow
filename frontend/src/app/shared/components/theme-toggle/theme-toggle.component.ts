import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../auth/auth.service';
import { ThemeService } from '../../theme/theme.service';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

export type ThemeToggleSize = 'sm' | 'md';
export type ThemeToggleVariant = 'subtle' | 'floating';

const SIZE_CLASSES: Record<ThemeToggleSize, { button: string; icon: string }> = {
  sm: { button: 'size-7', icon: 'w-3.5 h-3.5' },
  md: { button: 'size-8', icon: 'w-4 h-4' },
};

const VARIANT_CLASSES: Record<ThemeToggleVariant, string> = {
  subtle: 'border-border-subtle/80 bg-surface-subtle/70 dark:bg-surface-card',
  floating: 'border-border-subtle bg-surface-card/90 backdrop-blur-md shadow-xs',
};

/** Botón reutilizable para alternar entre modo claro y oscuro. */
@Component({
  selector: 'kf-theme-toggle',
  standalone: true,
  imports: [TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex shrink-0',
  },
  template: `
    <button
      type="button"
      (click)="toggleTheme()"
      [attr.aria-pressed]="isDark()"
      [attr.aria-label]="labelKey() | translate"
      [attr.title]="labelKey() | translate"
      [class]="buttonClasses()"
    >
      <kf-icon [name]="isDark() ? 'icon-sun' : 'icon-moon'" [class]="sizeConfig().icon" />
    </button>
  `,
})
export class ThemeToggleComponent {
  private readonly authService = inject(AuthService);
  protected readonly themeService = inject(ThemeService);

  readonly size = input<ThemeToggleSize>('md');
  readonly variant = input<ThemeToggleVariant>('subtle');

  protected toggleTheme(): void {
    this.themeService.toggle();
    this.authService.syncSettingsIfAuthenticated({
      themePreference: this.themeService.preference(),
    });
  }

  protected readonly isDark = computed(() => this.themeService.theme() === 'dark');
  protected readonly labelKey = computed(() =>
    this.isDark() ? 'nav.theme.lightMode' : 'nav.theme.darkMode',
  );
  protected readonly sizeConfig = computed(() => SIZE_CLASSES[this.size()]);
  protected readonly buttonClasses = computed(
    () =>
      `inline-flex items-center justify-center rounded-full border leading-none text-text-muted hover:text-text-main transition-colors cursor-pointer shrink-0 ${this.sizeConfig().button} ${VARIANT_CLASSES[this.variant()]}`,
  );
}
