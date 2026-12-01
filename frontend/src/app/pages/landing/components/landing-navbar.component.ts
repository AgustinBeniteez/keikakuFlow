import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LogoComponent } from '../../../shared/components/logo/logo.component';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle.component';
import { AppLanguage, LanguageService } from '../../../shared/language/language.service';

@Component({
  selector: 'kf-landing-navbar',
  standalone: true,
  imports: [RouterLink, TranslatePipe, LogoComponent, SvgIconComponent, ThemeToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="sticky top-0 z-40 border-b border-border-subtle/50 bg-neutral-0/85 dark:bg-ink-300/85 backdrop-blur-md transition-colors duration-200"
    >
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <!-- Logo -->
        <a
          href="#top"
          class="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          [attr.aria-label]="'nav.homeAria' | translate"
        >
          <kf-logo size="sm" />
        </a>

        <!-- Navegación desktop -->
        <nav class="hidden md:flex items-center gap-7 text-sm font-medium text-text-muted">
          <a href="#features" class="hover:text-text-main transition-colors">
            {{ 'landing.nav.features' | translate }}
          </a>
          <a href="#how-it-works" class="hover:text-text-main transition-colors">
            {{ 'landing.nav.howItWorks' | translate }}
          </a>
          <a href="#preview" class="hover:text-text-main transition-colors">
            {{ 'landing.nav.preview' | translate }}
          </a>
        </nav>

        <!-- Acciones derecha -->
        <div class="flex items-center gap-2 sm:gap-3">
          <!-- Selector de idioma compacto -->
          <div
            class="hidden sm:inline-flex items-center rounded-full border border-border-subtle/80 bg-surface-subtle/70 dark:bg-surface-card p-0.5 text-[11px] font-semibold"
            role="group"
            [attr.aria-label]="'nav.language' | translate"
          >
            @for (lang of languageService.languages; track lang.code) {
              <button
                type="button"
                (click)="setLanguage(lang.code)"
                class="px-2 py-1 rounded-full transition-colors cursor-pointer"
                [class]="
                  languageService.currentLang() === lang.code
                    ? 'bg-neutral-0 dark:bg-ink-200 text-text-main shadow-2xs'
                    : 'text-text-muted hover:text-text-main'
                "
                [attr.aria-pressed]="languageService.currentLang() === lang.code"
                [title]="lang.label"
              >
                {{ lang.short }}
              </button>
            }
          </div>

          <!-- Toggle tema claro / oscuro -->
          <kf-theme-toggle />

          <a
            routerLink="/login"
            class="hidden sm:inline-flex items-center px-3 py-2 text-sm font-medium text-text-main hover:text-brand-400 dark:hover:text-brand-100 transition-colors"
          >
            {{ 'landing.nav.login' | translate }}
          </a>

          <a
            routerLink="/login"
            [queryParams]="{ tab: 'register' }"
            class="hidden sm:inline-flex items-center justify-center rounded-full bg-lilac-300 hover:bg-lilac-200 px-4 py-2 text-xs sm:text-sm font-semibold text-ink-300 transition-all active:scale-[0.99]"
          >
            {{ 'landing.nav.createSpace' | translate }}
          </a>

          <!-- Botón menú móvil -->
          <button
            type="button"
            (click)="toggleMobileMenu()"
            class="md:hidden p-2 rounded-full border border-border-subtle/80 bg-surface-subtle/70 dark:bg-surface-card text-text-main cursor-pointer"
            [attr.aria-expanded]="mobileMenuOpen()"
            [attr.aria-label]="
              (mobileMenuOpen() ? 'landing.nav.menuClose' : 'landing.nav.menuOpen') | translate
            "
          >
            <kf-icon [name]="mobileMenuOpen() ? 'icon-x' : 'icon-list'" class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Menú móvil desplegable -->
      @if (mobileMenuOpen()) {
        <div
          class="md:hidden border-t border-border-subtle/60 bg-neutral-0 dark:bg-ink-300 px-4 py-4 space-y-4"
        >
          <nav class="flex flex-col gap-3 text-sm font-medium text-text-muted">
            <a href="#features" (click)="closeMobileMenu()" class="hover:text-text-main py-1">
              {{ 'landing.nav.features' | translate }}
            </a>
            <a href="#how-it-works" (click)="closeMobileMenu()" class="hover:text-text-main py-1">
              {{ 'landing.nav.howItWorks' | translate }}
            </a>
            <a href="#preview" (click)="closeMobileMenu()" class="hover:text-text-main py-1">
              {{ 'landing.nav.preview' | translate }}
            </a>
          </nav>

          <div class="flex items-center justify-between pt-2 border-t border-border-subtle/50">
            <span class="text-xs font-medium text-text-muted">{{ 'nav.language' | translate }}</span>
            <div
              class="inline-flex items-center rounded-full border border-border-subtle/80 bg-surface-subtle/70 dark:bg-surface-card p-0.5 text-[11px] font-semibold"
            >
              @for (lang of languageService.languages; track lang.code) {
                <button
                  type="button"
                  (click)="setLanguage(lang.code)"
                  class="px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                  [class]="
                    languageService.currentLang() === lang.code
                      ? 'bg-neutral-0 dark:bg-ink-200 text-text-main shadow-2xs'
                      : 'text-text-muted hover:text-text-main'
                  "
                >
                  {{ lang.short }}
                </button>
              }
            </div>
          </div>

          <div class="flex flex-col gap-2 pt-1">
            <a
              routerLink="/login"
              [queryParams]="{ tab: 'register' }"
              (click)="closeMobileMenu()"
              class="inline-flex w-full items-center justify-center rounded-full bg-lilac-300 hover:bg-lilac-200 px-4 py-2.5 text-sm font-semibold text-ink-300 transition-colors"
            >
              {{ 'landing.nav.createSpace' | translate }}
            </a>
            <a
              routerLink="/login"
              (click)="closeMobileMenu()"
              class="inline-flex w-full items-center justify-center rounded-full border border-border-subtle px-4 py-2.5 text-sm font-medium text-text-main hover:bg-surface-subtle transition-colors"
            >
              {{ 'landing.nav.login' | translate }}
            </a>
          </div>
        </div>
      }
    </header>
  `,
})
export class LandingNavbarComponent {
  protected readonly languageService = inject(LanguageService);
  protected readonly mobileMenuOpen = signal(false);

  protected setLanguage(lang: AppLanguage): void {
    this.languageService.setLanguage(lang);
  }

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
