import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../auth/auth.service';
import { AppLanguage, LanguageService } from '../../language/language.service';

export type LanguageSelectorSize = 'sm' | 'md';

const BUTTON_PADDING: Record<LanguageSelectorSize, string> = {
  sm: 'px-2 py-1',
  md: 'px-2.5 py-1',
};

/** Selector compacto de idioma (ES / EN / JA) reutilizable. */
@Component({
  selector: 'kf-language-selector',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex shrink-0',
  },
  template: `
    <div
      class="inline-flex items-center rounded-full border border-border-subtle/80 bg-surface-subtle/70 dark:bg-surface-card p-0.5 text-[11px] font-semibold"
      role="group"
      [attr.aria-label]="'nav.language' | translate"
    >
      @for (lang of languageService.languages; track lang.code) {
        <button
          type="button"
          (click)="setLanguage(lang.code)"
          [class]="buttonClasses(languageService.currentLang() === lang.code)"
          [attr.aria-pressed]="languageService.currentLang() === lang.code"
          [title]="lang.label"
        >
          {{ lang.short }}
        </button>
      }
    </div>
  `,
})
export class LanguageSelectorComponent {
  private readonly authService = inject(AuthService);
  protected readonly languageService = inject(LanguageService);

  readonly size = input<LanguageSelectorSize>('sm');

  private readonly paddingClass = computed(() => BUTTON_PADDING[this.size()]);

  protected setLanguage(lang: AppLanguage): void {
    if (lang === this.languageService.currentLang()) {
      return;
    }
    this.languageService.setLanguage(lang);
    this.authService.syncSettingsIfAuthenticated({ language: lang });
  }

  protected buttonClasses(active: boolean): string {
    const state = active
      ? 'bg-surface-page dark:bg-ink-200 text-text-main shadow-2xs'
      : 'text-text-muted hover:text-text-main';
    return `${this.paddingClass()} rounded-full transition-colors cursor-pointer ${state}`;
  }
}
