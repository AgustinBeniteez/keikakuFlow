import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { FieldFeedback, PasswordInputSize } from '../password-input/password-input.component';
import { SpriteIconName, SvgIconComponent } from '../svg-icon/svg-icon.component';

export const EMAIL_MAX_LENGTH = 120;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Valida un correo electrónico con las mismas reglas del registro y el backend. */
export function evaluateEmail(
  value: string,
  showValidation: boolean,
  defaultHintKey: string | null = 'auth.hints.email',
): FieldFeedback {
  const trimmed = value.trim();
  if (!showValidation) {
    return { status: 'default', messageKey: defaultHintKey };
  }
  if (!EMAIL_PATTERN.test(trimmed) || trimmed.length > EMAIL_MAX_LENGTH) {
    return { status: 'error', messageKey: 'auth.errors.emailInvalid' };
  }
  return { status: 'success', messageKey: 'auth.validation.emailValid' };
}

/** Input reutilizable con icono opcional, estados de validación y texto de ayuda/error. */
@Component({
  selector: 'kf-validated-input',
  standalone: true,
  imports: [TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
  template: `
    <div>
      <div [class]="containerClasses()">
        @if (icon(); as iconName) {
          <kf-icon [name]="iconName" class="w-4 h-4 text-text-muted shrink-0" />
        }
        <input
          class="w-full min-w-0"
          [id]="inputId()"
          [type]="type()"
          [name]="name()"
          [value]="value()"
          (input)="onInput($event)"
          (blur)="blurred.emit()"
          [attr.aria-invalid]="feedback().status === 'error'"
          [attr.aria-label]="ariaLabel() || null"
          [autocomplete]="autocomplete() || null"
          [placeholder]="placeholder()"
        />
        @if (feedback().status === 'success') {
          <kf-icon name="icon-check" class="w-4 h-4 text-success shrink-0" />
        } @else if (feedback().status === 'warning') {
          <kf-icon name="icon-help-circle" class="w-4 h-4 text-warning shrink-0" />
        } @else if (feedback().status === 'error') {
          <kf-icon name="icon-x" class="w-4 h-4 text-error shrink-0" />
        }
      </div>
      @if (feedback().messageKey; as messageKey) {
        <p [class]="hintClasses()">
          {{ messageKey | translate: feedback().params }}
        </p>
      }
    </div>
  `,
})
export class ValidatedInputComponent {
  readonly inputId = input.required<string>();
  readonly name = input<string>('');
  readonly type = input<'text' | 'email'>('text');
  readonly value = input<string>('');
  readonly autocomplete = input<string>('');
  readonly placeholder = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly icon = input<SpriteIconName | null>(null);
  readonly size = input<PasswordInputSize>('md');
  readonly feedback = input<FieldFeedback>({ status: 'default', messageKey: null });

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
}
