import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

export type FieldStatus = 'default' | 'success' | 'warning' | 'error';
export type PasswordInputSize = 'md' | 'lg';

export interface FieldFeedback {
  status: FieldStatus;
  messageKey: string | null;
  params?: Record<string, string | number | undefined>;
}

export const PASSWORD_MIN_LENGTH = 8;

/** Valida una contraseña nueva con las reglas del registro (mínimo 8 caracteres y fortaleza). */
export function evaluateNewPassword(
  value: string,
  showValidation: boolean,
  minLength = PASSWORD_MIN_LENGTH,
): FieldFeedback {
  if (!showValidation) {
    return {
      status: 'default',
      messageKey: 'auth.hints.registerPassword',
      params: { min: minLength },
    };
  }
  if (value.length < minLength) {
    return {
      status: 'error',
      messageKey: 'auth.errors.passwordMinLength',
      params: { min: minLength },
    };
  }
  if (!/\d/.test(value) || !/[A-Za-z]/.test(value)) {
    return { status: 'warning', messageKey: 'auth.validation.passwordWeakWarning' };
  }
  return { status: 'success', messageKey: 'auth.validation.passwordStrong' };
}

/** Valida la confirmación de contraseña mostrando error en rojo únicamente si no coincide. */
export function evaluateConfirmPassword(
  value: string,
  targetPassword: string,
  showValidation: boolean,
): FieldFeedback {
  if (!showValidation || value === targetPassword) {
    return { status: 'default', messageKey: null };
  }
  return { status: 'error', messageKey: 'accountSettings.account.passwordMismatchError' };
}

/** Input de contraseña reutilizable con estados visuales, hint y botón para mostrar/ocultar. */
@Component({
  selector: 'kf-password-input',
  standalone: true,
  imports: [TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
  template: `
    <div>
      <div [class]="containerClasses()">
        <kf-icon name="icon-lock" class="w-4 h-4 text-text-muted shrink-0" />
        <input
          class="w-full min-w-0"
          [id]="inputId()"
          [type]="showPassword() ? 'text' : 'password'"
          [name]="name()"
          [value]="value()"
          (input)="onInput($event)"
          (blur)="blurred.emit()"
          [attr.aria-invalid]="feedback().status === 'error'"
          [attr.aria-label]="ariaLabel() || null"
          [autocomplete]="autocomplete()"
          [placeholder]="placeholder()"
        />
        @if (feedback().status === 'success') {
          <kf-icon name="icon-check" class="w-4 h-4 text-success shrink-0" />
        } @else if (feedback().status === 'warning') {
          <kf-icon name="icon-help-circle" class="w-4 h-4 text-warning shrink-0" />
        } @else if (feedback().status === 'error') {
          <kf-icon name="icon-x" class="w-4 h-4 text-error shrink-0" />
        }
        <button
          type="button"
          (click)="toggleVisibility()"
          [attr.aria-label]="
            (showPassword() ? 'auth.actions.hidePassword' : 'auth.actions.showPassword') | translate
          "
          class="btn btn-ghost btn-xs btn-circle text-text-muted hover:text-base-content shrink-0"
        >
          <kf-icon [name]="showPassword() ? 'icon-eye-off' : 'icon-eye'" class="w-4 h-4" />
        </button>
      </div>
      @if (feedback().messageKey; as messageKey) {
        <p [class]="hintClasses()">
          {{ messageKey | translate: feedback().params }}
        </p>
      }
    </div>
  `,
})
export class PasswordInputComponent {
  readonly inputId = input.required<string>();
  readonly name = input<string>('password');
  readonly value = input<string>('');
  readonly autocomplete = input<string>('current-password');
  readonly placeholder = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly size = input<PasswordInputSize>('md');
  readonly feedback = input<FieldFeedback>({ status: 'default', messageKey: null });
  readonly showPassword = model<boolean>(false);

  readonly valueChange = output<string>();
  readonly blurred = output<void>();

  protected readonly containerClasses = computed(() => {
    const sizeClass =
      this.size() === 'lg' ? 'kf-input-lg' : 'h-10! text-xs sm:text-sm text-text-main';
    const base = `input kf-input ${sizeClass}`;
    const status = this.feedback().status;
    if (status === 'success') return `${base} kf-input-success`;
    if (status === 'warning') return `${base} kf-input-warning`;
    if (status === 'error') return `${base} kf-input-error`;
    return base;
  });

  protected readonly hintClasses = computed(() => {
    const base = 'mt-1.5 text-xs leading-snug';
    const status = this.feedback().status;
    if (status === 'success') return `${base} text-success`;
    if (status === 'warning') return `${base} text-warning`;
    if (status === 'error') return `${base} text-error`;
    return `${base} text-text-muted`;
  });

  protected onInput(event: Event): void {
    this.valueChange.emit((event.target as HTMLInputElement).value);
  }

  protected toggleVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }
}
