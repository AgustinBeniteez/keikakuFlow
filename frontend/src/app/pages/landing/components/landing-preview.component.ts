import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ThemeService } from '../../../shared/theme/theme.service';

@Component({
  selector: 'kf-landing-preview',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="preview" class="relative z-10 pb-14 sm:pb-20 scroll-mt-20">
      <div class="mx-auto max-w-5xl px-4 sm:px-6">
        <div
          class="rounded-2xl border border-brand-300/20 dark:border-brand-300/30 bg-surface-card shadow-lg shadow-brand-300/5 dark:shadow-ink-500/50 overflow-hidden transition-colors"
        >
          <img
            [src]="previewSrc()"
            [alt]="'landing.preview.caption' | translate"
            width="1948"
            height="1044"
            class="block w-full h-auto select-none"
            loading="eager"
            decoding="async"
          />
        </div>

        <!-- Pie sutil bajo la vista previa -->
        <p class="mt-5 text-center text-xs font-medium text-text-muted">
          {{ 'landing.preview.caption' | translate }}
        </p>
      </div>
    </section>
  `,
})
export class LandingPreviewComponent {
  private readonly themeService = inject(ThemeService);

  protected readonly previewSrc = computed(() =>
    this.themeService.theme() === 'dark'
      ? 'assets/images/preview-dark.webp'
      : 'assets/images/preview-light.webp',
  );
}
