import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

export type FloatingBgTone = 'canvas' | 'page';
export type FloatingBgVariant = 'desktop' | 'compact' | 'responsive';

const TONE_CLASSES: Record<FloatingBgTone, string> = {
  canvas: 'text-neutral-0 dark:text-surface-elevated',
  page: 'text-brand-50 dark:text-surface-elevated',
};

/** Fondo decorativo reutilizable con SVGs flotantes animados (lupa, carpeta, K y wordmark flow). */
@Component({
  selector: 'kf-floating-bg',
  standalone: true,
  imports: [SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pointer-events-none select-none block',
    'aria-hidden': 'true',
  },
  template: `
    <div [class]="containerClasses()">
      @if (variant() === 'compact') {
        <kf-icon name="bg-search" class="absolute -top-6 left-2 w-24 h-24 -rotate-12 kf-float kf-float-1" />
        <span class="absolute bottom-1 left-4 font-serif italic text-3xl -rotate-12 kf-float kf-float-2">
          flow
        </span>
        <kf-icon name="bg-folder" class="absolute -top-10 right-2 w-28 h-28 kf-float kf-float-3" />
        <kf-icon name="bg-logo-k" class="absolute -bottom-8 right-6 w-24 h-28 kf-float kf-float-4" />
      } @else if (variant() === 'responsive') {
        <kf-icon
          name="bg-search"
          class="absolute top-4 -left-4 sm:top-[6%] sm:left-[2%] lg:left-[4%] w-24 h-24 sm:w-36 sm:h-36 md:w-48 md:h-48 lg:w-60 lg:h-60 -rotate-12 kf-float kf-float-1"
        />
        <span
          class="absolute bottom-10 left-3 sm:bottom-[18%] sm:left-[4%] lg:left-[5%] font-serif italic text-3xl sm:text-5xl lg:text-7xl -rotate-12 kf-float kf-float-2"
        >
          flow
        </span>
        <kf-icon
          name="bg-folder"
          class="absolute top-2 -right-4 sm:top-[4%] sm:right-[2%] lg:right-[4%] w-28 h-28 sm:w-40 sm:h-40 md:w-52 md:h-52 lg:w-64 lg:h-64 kf-float kf-float-3"
        />
        <kf-icon
          name="bg-logo-k"
          class="absolute bottom-4 -right-2 sm:bottom-[8%] sm:right-[3%] lg:right-[5%] w-24 h-28 sm:w-36 sm:h-44 md:w-48 md:h-56 lg:w-60 lg:h-68 kf-float kf-float-4"
        />
      } @else {
        <kf-icon
          name="bg-search"
          class="absolute top-[16%] left-[3%] w-52 h-52 lg:w-64 lg:h-64 -rotate-12 kf-float kf-float-1"
        />
        <span
          class="absolute bottom-[14%] left-[4%] font-serif italic text-6xl lg:text-7xl -rotate-12 kf-float kf-float-2"
        >
          flow
        </span>
        <kf-icon name="bg-folder" class="absolute top-[7%] right-[3%] w-56 h-56 lg:w-72 lg:h-72 kf-float kf-float-3" />
        <kf-icon name="bg-logo-k" class="absolute bottom-[5%] right-[5%] w-52 h-60 lg:w-64 lg:h-72 kf-float kf-float-4" />
      }
    </div>
  `,
})
export class FloatingBgComponent {
  readonly tone = input<FloatingBgTone>('canvas');
  readonly variant = input<FloatingBgVariant>('desktop');

  protected readonly containerClasses = computed(() => {
    const visibility = this.variant() === 'desktop' ? 'hidden md:block' : 'block';
    return `${visibility} pointer-events-none select-none ${TONE_CLASSES[this.tone()]}`;
  });
}
