import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LogoComponent } from '../../../shared/components/logo/logo.component';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';

@Component({
  selector: 'kf-landing-cta-footer',
  standalone: true,
  imports: [RouterLink, TranslatePipe, LogoComponent, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- CTA final -->
    <section class="py-16 sm:py-24">
      <div class="mx-auto max-w-3xl px-4 sm:px-6 text-center">
        <h2 class="font-serif italic font-normal text-3xl sm:text-5xl leading-[1.1] text-text-main mb-4">
          <span class="block">{{ 'landing.cta.titleLine1' | translate }}</span>
          <span class="block">{{ 'landing.cta.titleLine2' | translate }}</span>
        </h2>

        <p class="text-xs sm:text-sm text-text-muted mb-7">
          {{ 'landing.cta.subtitle' | translate }}
        </p>

        <a
          routerLink="/login"
          [queryParams]="{ tab: 'register' }"
          class="btn btn-primary h-11 px-8 rounded-full! gap-2 shadow-xs active:scale-[0.99]"
        >
          <span>{{ 'landing.cta.button' | translate }}</span>
          <kf-icon name="icon-arrow-up-right" class="w-4 h-4" />
        </a>
      </div>
    </section>

    <!-- Footer -->
    <footer class="border-t border-border-subtle/60 py-8 sm:py-10">
      <div
        class="mx-auto max-w-5xl px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
      >
        <div class="space-y-2">
          <a
            routerLink="/"
            fragment="top"
            class="inline-flex items-center"
            [attr.aria-label]="'nav.homeAria' | translate"
          >
            <kf-logo size="sm" />
          </a>
          <p class="text-[11px] text-text-muted">
            {{ 'landing.footer.copyright' | translate }}
          </p>
        </div>

        <nav class="flex flex-wrap items-center gap-5 text-xs font-medium text-text-muted">
          <a routerLink="/" fragment="features" class="hover:text-text-main transition-colors">
            {{ 'landing.nav.features' | translate }}
          </a>
          <a routerLink="/" fragment="how-it-works" class="hover:text-text-main transition-colors">
            {{ 'landing.nav.howItWorks' | translate }}
          </a>
          <a routerLink="/subscription" class="hover:text-text-main transition-colors">
            {{ 'landing.nav.subscription' | translate }}
          </a>
          <a routerLink="/login" class="hover:text-text-main transition-colors">
            {{ 'landing.nav.login' | translate }}
          </a>
        </nav>
      </div>
    </footer>
  `,
})
export class LandingCtaFooterComponent {}
