import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageSelectorComponent } from '../../../shared/components/language-selector/language-selector.component';
import { LogoComponent } from '../../../shared/components/logo/logo.component';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle.component';

@Component({
  selector: 'kf-landing-navbar',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    LanguageSelectorComponent,
    LogoComponent,
    SvgIconComponent,
    ThemeToggleComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="sticky top-0 z-40 border-b border-border-subtle/50 bg-surface-page/85 backdrop-blur-md transition-colors duration-200"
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
          <kf-language-selector class="hidden sm:inline-flex" />

          <!-- Toggle tema claro / oscuro -->
          <kf-theme-toggle />

          <a
            routerLink="/login"
            class="hidden sm:inline-flex items-center px-3 py-2 text-sm font-medium text-text-main hover:text-brand-link transition-colors"
          >
            {{ 'landing.nav.login' | translate }}
          </a>

          <a
            routerLink="/login"
            [queryParams]="{ tab: 'register' }"
            class="btn btn-primary btn-sm h-9 px-4 rounded-full! hidden sm:inline-flex text-xs sm:text-sm active:scale-[0.99]"
          >
            {{ 'landing.nav.createSpace' | translate }}
          </a>

          <!-- Botón menú móvil -->
          <button
            type="button"
            (click)="toggleMobileMenu()"
            class="btn btn-ghost btn-circle btn-sm md:hidden border border-border-subtle/80 bg-surface-subtle/70 dark:bg-surface-card text-text-main"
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
          class="md:hidden border-t border-border-subtle/60 bg-surface-page px-4 py-4 space-y-4"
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
            <kf-language-selector size="md" />
          </div>

          <div class="flex flex-col gap-2 pt-1">
            <a
              routerLink="/login"
              [queryParams]="{ tab: 'register' }"
              (click)="closeMobileMenu()"
              class="btn btn-primary w-full rounded-full!"
            >
              {{ 'landing.nav.createSpace' | translate }}
            </a>
            <a
              routerLink="/login"
              (click)="closeMobileMenu()"
              class="btn btn-ghost w-full rounded-full! border border-border-subtle font-medium text-text-main hover:bg-surface-subtle"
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
  protected readonly mobileMenuOpen = signal(false);

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
