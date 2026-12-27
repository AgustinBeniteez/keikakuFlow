import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';
import { ProjectSummary, ProjectsService } from '../../../shared/projects/projects.service';

/** Modal simple para crear un nuevo proyecto personal (CU-03). */
@Component({
  selector: 'kf-new-project-modal',
  standalone: true,
  imports: [FormsModule, TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      (click)="onBackdropClick($event)"
    >
      <div
        class="w-full max-w-md rounded-2xl border border-border-subtle bg-surface-card p-6 shadow-2xl space-y-5"
      >
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-base font-bold text-text-main">
            {{ 'home.newProjectModal.title' | translate }}
          </h2>
          <button
            type="button"
            (click)="closed.emit()"
            class="btn btn-ghost btn-circle btn-xs text-text-muted hover:text-text-main"
            [attr.aria-label]="'home.newProjectModal.cancel' | translate"
          >
            <kf-icon name="icon-x" class="w-4 h-4" />
          </button>
        </div>

        <form (submit)="onSubmit($event)" class="space-y-4" novalidate>
          <div class="flex flex-col gap-1.5">
            <label
              for="kf-new-project-name"
              class="text-[11px] font-semibold uppercase tracking-wider text-text-muted"
            >
              {{ 'home.newProjectModal.nameLabel' | translate }}
            </label>
            <input
              id="kf-new-project-name"
              name="name"
              type="text"
              maxlength="100"
              [(ngModel)]="name"
              [placeholder]="'home.newProjectModal.namePlaceholder' | translate"
              class="input kf-input h-10! text-sm text-text-main"
              autofocus
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <label
              for="kf-new-project-description"
              class="text-[11px] font-semibold uppercase tracking-wider text-text-muted"
            >
              {{ 'home.newProjectModal.descriptionLabel' | translate }}
            </label>
            <textarea
              id="kf-new-project-description"
              name="description"
              rows="3"
              maxlength="1000"
              [(ngModel)]="description"
              [placeholder]="'home.newProjectModal.descriptionPlaceholder' | translate"
              class="textarea w-full rounded-2xl border border-border-subtle bg-surface-card dark:bg-surface-deep px-4 py-3 text-sm text-text-main placeholder:text-text-muted/70 focus:border-secondary focus:outline-none"
            ></textarea>
          </div>

          @if (errorMessage()) {
            <p class="text-xs text-error font-medium">
              {{ errorMessage() }}
            </p>
          }

          <div class="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              (click)="closed.emit()"
              [disabled]="saving()"
              class="btn btn-sm h-9 px-4 rounded-full! border border-border-subtle bg-surface-card hover:bg-surface-subtle text-xs font-medium text-text-main"
            >
              {{ 'home.newProjectModal.cancel' | translate }}
            </button>
            <button
              type="submit"
              [disabled]="saving()"
              class="btn btn-sm h-9 px-5 rounded-full! bg-secondary hover:bg-brand-400 border-0 text-xs font-semibold text-white disabled:opacity-60"
            >
              @if (saving()) {
                <span class="loading loading-spinner loading-xs"></span>
              }
              <span>{{ 'home.newProjectModal.create' | translate }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class NewProjectModalComponent {
  private readonly projectsService = inject(ProjectsService);
  private readonly translate = inject(TranslateService);

  readonly closed = output<void>();
  readonly created = output<ProjectSummary>();

  protected name = '';
  protected description = '';
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal('');

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget && !this.saving()) {
      this.closed.emit();
    }
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    const trimmedName = this.name.trim();

    if (trimmedName.length < 2) {
      this.errorMessage.set(this.translate.instant('home.newProjectModal.nameMinError'));
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');

    try {
      const project = await this.projectsService.createProject({
        name: trimmedName,
        description: this.description.trim() || null,
      });
      this.created.emit(project);
    } catch (err) {
      this.errorMessage.set(this.resolveApiError(err));
    } finally {
      this.saving.set(false);
    }
  }

  private resolveApiError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      const code = err.error?.code;
      if (typeof code === 'string' && code.startsWith('apiErrors.')) {
        const translated = this.translate.instant(code, err.error?.params || {});
        if (translated && translated !== code) {
          return translated;
        }
      }
      if (err.error?.message) {
        return err.error.message;
      }
    }
    return this.translate.instant('home.newProjectModal.createError');
  }
}
