import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LogoComponent } from '../../../shared/components/logo/logo.component';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';

@Component({
  selector: 'kf-landing-hero',
  standalone: true,
  imports: [RouterLink, TranslatePipe, LogoComponent, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="relative pt-14 pb-10 sm:pt-20 sm:pb-14">
      <!-- Resplandor ambiental sutil -->
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-3xl rounded-full bg-brand-300/10 dark:bg-brand-300/15 blur-3xl"
      ></div>

      <div class="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 text-center">
        <!-- Eyebrow -->
        <p
          class="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-text-muted mb-6 sm:mb-8"
        >
          {{ 'landing.hero.eyebrow' | translate }}
        </p>

        <!-- Logo protagonista -->
        <div class="flex justify-center mb-5 sm:mb-6">
          <kf-logo size="lg" class="sm:scale-115 origin-center" />
        </div>

        <!-- Tagline en Instrument Serif itálica -->
        <h1
          class="font-serif italic font-normal text-3xl sm:text-5xl tracking-tight text-text-main mb-4 sm:mb-5"
        >
          {{ 'landing.hero.tagline' | translate }}
        </h1>

        <!-- Subtítulo -->
        <p class="mx-auto max-w-xl text-sm sm:text-base leading-relaxed text-text-muted mb-7 sm:mb-9">
          {{ 'landing.hero.subtitle' | translate }}
        </p>

        <!-- CTAs -->
        <div class="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
          <a
            routerLink="/login"
            [queryParams]="{ tab: 'register' }"
            class="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-lilac-300 hover:bg-lilac-200 px-7 py-3 text-sm font-semibold text-ink-300 shadow-xs transition-all active:scale-[0.99]"
          >
            <span>{{ 'landing.hero.primaryCta' | translate }}</span>
            <kf-icon name="icon-arrow-up-right" class="w-4 h-4" />
          </a>

          <a
            href="#features"
            class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-text-main hover:text-brand-400 dark:hover:text-brand-100 transition-colors"
          >
            <span>{{ 'landing.hero.secondaryCta' | translate }}</span>
            <kf-icon name="icon-chevron-right" class="w-4 h-4 text-text-muted" />
          </a>
        </div>

        <!-- Micro nota -->
        <p class="mt-5 inline-flex items-center justify-center gap-1.5 text-xs text-text-muted/90">
          <kf-icon name="icon-premium" class="w-3.5 h-3.5 text-brand-300 dark:text-brand-100" />
          <span>{{ 'landing.hero.note' | translate }}</span>
        </p>
      </div>
    </section>
  `,
})
export class LandingHeroComponent {}
