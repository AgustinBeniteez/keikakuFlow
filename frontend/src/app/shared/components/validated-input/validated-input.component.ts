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
  const TRIMMED = value.trim();
  if (!showValidation) {
    return { status: 'default', messageKey: defaultHintKey };
  }
  if (!EMAIL_PATTERN.test(TRIMMED) || TRIMMED.length > EMAIL_MAX_LENGTH) {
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
    const SIZE_CLASS =
      this.size() === 'lg' ? 'kf-input-lg' : 'h-10! text-xs sm:text-sm text-text-main';
    const BASE = `input kf-input ${SIZE_CLASS}`;
    const STATUS = this.feedback().status;
    if (STATUS === 'success') return `${BASE} kf-input-success`;
    if (STATUS === 'warning') return `${BASE} kf-input-warning`;
    if (STATUS === 'error') return `${BASE} kf-input-error`;
    return BASE;
  });

  protected readonly hintClasses = computed(() => {
    const BASE = 'mt-1.5 text-xs leading-snug';
    const STATUS = this.feedback().status;
    if (STATUS === 'success') return `${BASE} text-success`;
    if (STATUS === 'warning') return `${BASE} text-warning`;
    if (STATUS === 'error') return `${BASE} text-error`;
    return `${BASE} text-text-muted`;
  });

  protected onInput(event: Event): void {
    this.valueChange.emit((event.target as HTMLInputElement).value);
  }
}
