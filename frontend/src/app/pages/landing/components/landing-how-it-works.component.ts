import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SvgIconComponent, SpriteIconName } from '../../../shared/components/svg-icon/svg-icon.component';

interface HowItWorksStep {
  index: number;
  icon: SpriteIconName;
}

@Component({
  selector: 'kf-landing-how-it-works',
  standalone: true,
  imports: [TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="how-it-works"
      class="border-t border-brand-300/20 py-14 sm:py-20 scroll-mt-20"
    >
      <div class="mx-auto max-w-5xl px-4 sm:px-6">
        <h2 class="font-serif italic font-normal text-3xl sm:text-4xl text-text-main mb-10 sm:mb-12">
          {{ 'landing.howItWorks.title' | translate }}
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
          @for (step of steps; track step.index) {
            <div class="space-y-2.5">
              <div
                class="w-8 h-8 rounded-lg border border-border-subtle/80 bg-surface-card inline-flex items-center justify-center text-brand-400 dark:text-brand-100"
              >
                <kf-icon [name]="step.icon" class="w-4 h-4" />
              </div>

              <h3 class="text-sm sm:text-base font-bold text-text-main">
                {{ ('landing.howItWorks.steps.' + step.index + '.title') | translate }}
              </h3>

              <p class="text-xs sm:text-sm leading-relaxed text-text-muted">
                {{ ('landing.howItWorks.steps.' + step.index + '.desc') | translate }}
              </p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class LandingHowItWorksComponent {
  protected readonly steps: readonly HowItWorksStep[] = [
    { index: 0, icon: 'icon-plus' },
    { index: 1, icon: 'icon-users' },
    { index: 2, icon: 'icon-rocket' },
  ];
}
