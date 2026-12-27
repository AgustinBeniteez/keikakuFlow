import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';
import { LanguageService } from '../../../shared/language/language.service';
import { CurrentUserService } from '../../../shared/user/current-user.service';

/** Cabecera de bienvenida del inicio (/app) con saludo según la hora y acciones rápidas. */
@Component({
  selector: 'kf-home-header',
  standalone: true,
  imports: [TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="min-w-0">
        <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-text-main truncate">
          {{ greetingKey() | translate: greetingParams() }}
        </h1>
        <p class="mt-1 text-xs sm:text-sm text-text-muted capitalize">
          {{ formattedToday() }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          (click)="newCompanyClick.emit()"
          class="btn btn-sm h-10 px-4 rounded-full! border border-border-subtle bg-surface-card hover:bg-surface-subtle text-xs font-semibold text-text-main gap-1.5"
        >
          <kf-icon name="icon-plus" class="w-3.5 h-3.5" />
          <span>{{ 'home.header.newCompany' | translate }}</span>
        </button>

        <button
          type="button"
          (click)="newProjectClick.emit()"
          class="btn btn-sm h-10 px-5 rounded-full! bg-secondary hover:bg-brand-400 border-0 text-xs font-semibold text-white gap-1.5 shadow-xs"
        >
          <kf-icon name="icon-plus" class="w-3.5 h-3.5" />
          <span>{{ 'home.header.newProject' | translate }}</span>
        </button>
      </div>
    </section>
  `,
})
export class HomeHeaderComponent {
  private readonly userService = inject(CurrentUserService);
  private readonly languageService = inject(LanguageService);

  readonly newCompanyClick = output<void>();
  readonly newProjectClick = output<void>();

  protected readonly greetingKey = computed(() => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 13) {
      return 'home.header.greetingMorning';
    }
    if (hour >= 13 && hour < 20) {
      return 'home.header.greetingAfternoon';
    }
    return 'home.header.greetingEvening';
  });

  protected readonly greetingParams = computed(() => ({
    name: this.userService.displayName() || 'KeikakuFlow',
  }));

  protected readonly formattedToday = computed(() => {
    const lang = this.languageService.currentLang();
    return new Intl.DateTimeFormat(lang, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  });
}
