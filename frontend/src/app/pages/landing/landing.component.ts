import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LandingNavbarComponent } from './components/landing-navbar.component';
import { LandingHeroComponent } from './components/landing-hero.component';
import { LandingPreviewComponent } from './components/landing-preview.component';
import { LandingFeaturesComponent } from './components/landing-features.component';
import { LandingHowItWorksComponent } from './components/landing-how-it-works.component';
import { LandingCtaFooterComponent } from './components/landing-cta-footer.component';
import { FloatingBgComponent } from '../../shared/components/floating-bg/floating-bg.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    LandingNavbarComponent,
    LandingHeroComponent,
    LandingPreviewComponent,
    LandingFeaturesComponent,
    LandingHowItWorksComponent,
    LandingCtaFooterComponent,
    FloatingBgComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      id="top"
      class="min-h-screen bg-neutral-0 dark:bg-ink-300 text-text-main transition-colors duration-200"
    >
      <kf-landing-navbar />
      <main>
        <div class="relative overflow-hidden">
          <kf-floating-bg tone="page" variant="responsive" />
          <kf-landing-hero />
          <kf-landing-preview />
        </div>
        <kf-landing-features />
        <kf-landing-how-it-works />
      </main>
      <kf-landing-cta-footer />
    </div>
  `,
})
export class LandingComponent {}
