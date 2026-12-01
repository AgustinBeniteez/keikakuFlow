import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SvgIconComponent, SpriteIconName } from '../../../shared/components/svg-icon/svg-icon.component';

interface FeatureCardItem {
  index: number;
  icon: SpriteIconName;
}

@Component({
  selector: 'kf-landing-features',
  standalone: true,
  imports: [TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Franja de propuesta de valor -->
    <section class="border-y border-brand-300/20 bg-surface-elevated/40 dark:bg-surface-deep/30 py-14 sm:py-16">
      <div class="mx-auto max-w-5xl px-4 sm:px-6 text-center">
        <h2 class="text-lg sm:text-xl font-bold text-text-main tracking-tight mb-9 sm:mb-10">
          {{ 'landing.valueStrip.title' | translate }}
        </h2>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-7 sm:gap-8">
          @for (idx of valueIndices; track idx) {
            <div class="space-y-1.5">
              <h3 class="text-sm font-bold text-text-main">
                {{ ('landing.valueStrip.items.' + idx + '.title') | translate }}
              </h3>
              <p class="mx-auto max-w-xs text-xs sm:text-sm leading-relaxed text-text-muted">
                {{ ('landing.valueStrip.items.' + idx + '.desc') | translate }}
              </p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Sección de funcionalidades 2x2 -->
    <section id="features" class="py-16 sm:py-24 scroll-mt-20">
      <div class="mx-auto max-w-5xl px-4 sm:px-6">
        <div class="max-w-2xl mb-10 sm:mb-12">
          <p class="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-text-muted mb-3">
            {{ 'landing.features.eyebrow' | translate }}
          </p>

          <h2 class="font-serif italic font-normal text-3xl sm:text-5xl leading-[1.08] text-text-main mb-4">
            <span class="block">{{ 'landing.features.titleLine1' | translate }}</span>
            <span class="block">{{ 'landing.features.titleLine2' | translate }}</span>
          </h2>

          <p class="text-sm sm:text-base leading-relaxed text-text-muted">
            {{ 'landing.features.subtitle' | translate }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          @for (card of featureCards; track card.index) {
            <article
              class="group rounded-2xl border border-brand-300/20 dark:border-brand-300/25 bg-surface-card p-6 sm:p-7 flex flex-col justify-between transition-colors hover:border-brand-300/45"
            >
              <div>
                <div class="flex items-center justify-between mb-4">
                  <span class="font-serif italic text-2xl sm:text-3xl leading-none text-brand-300 dark:text-brand-100">
                    {{ ('landing.features.cards.' + card.index + '.number') | translate }}
                  </span>
                  <span
                    class="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-300/15 text-brand-400 dark:text-brand-100 inline-flex items-center justify-center"
                  >
                    <kf-icon [name]="card.icon" class="w-4 h-4" />
                  </span>
                </div>

                <h3 class="text-base sm:text-lg font-bold text-text-main mb-2">
                  {{ ('landing.features.cards.' + card.index + '.title') | translate }}
                </h3>

                <p class="text-xs sm:text-sm leading-relaxed text-text-muted mb-6">
                  {{ ('landing.features.cards.' + card.index + '.desc') | translate }}
                </p>
              </div>

              <div class="border-t border-lilac-200/70 dark:border-brand-300/25 pt-3.5">
                <p class="text-[11px] font-medium text-text-muted">
                  {{ ('landing.features.cards.' + card.index + '.tags') | translate }}
                </p>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class LandingFeaturesComponent {
  protected readonly valueIndices = [0, 1, 2];

  protected readonly featureCards: readonly FeatureCardItem[] = [
    { index: 0, icon: 'icon-file-text' },
    { index: 1, icon: 'icon-check' },
    { index: 2, icon: 'icon-message-circle' },
    { index: 3, icon: 'icon-calendar' },
  ];
}
