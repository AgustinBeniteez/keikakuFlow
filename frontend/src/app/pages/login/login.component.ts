import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../shared/auth/auth.service';
import { FloatingBgComponent } from '../../shared/components/floating-bg/floating-bg.component';
import { LogoComponent } from '../../shared/components/logo/logo.component';
import {
  FieldFeedback,
  FieldStatus,
  PasswordInputComponent,
  evaluateNewPassword,
} from '../../shared/components/password-input/password-input.component';
import { SvgIconComponent } from '../../shared/components/svg-icon/svg-icon.component';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';

type AuthTab = 'login' | 'register';
type LoginFieldFeedback = FieldFeedback & { messageKey: string };

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 50;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    LogoComponent,
    PasswordInputComponent,
    SvgIconComponent,
    ThemeToggleComponent,
    FloatingBgComponent,
  ],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit {
  private readonly route = inject(ActivatedRoute, { optional: true });
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  protected readonly activeTab = signal<AuthTab>(
    this.route?.snapshot.queryParamMap.get('tab') === 'register' ? 'register' : 'login',
  );
  protected readonly showPassword = signal(false);

  protected readonly usernameOrEmail = signal('');
  protected readonly username = signal('');
  protected readonly email = signal('');
  protected readonly password = signal('');

  protected readonly touchedUsernameOrEmail = signal(false);
  protected readonly touchedUsername = signal(false);
  protected readonly touchedEmail = signal(false);
  protected readonly touchedPassword = signal(false);
  protected readonly submitted = signal(false);

  protected readonly isSubmitting = signal(false);
  protected readonly serverErrorKey = signal<string | null>(null);
  protected readonly serverErrorText = signal<string | null>(null);

  protected readonly usernameOrEmailFeedback = computed<LoginFieldFeedback>(() => {
    const value = this.usernameOrEmail().trim();
    const show = this.touchedUsernameOrEmail() || this.submitted();
    if (!show) {
      return { status: 'default', messageKey: 'auth.hints.usernameOrEmail' };
    }
    if (!value) {
      return { status: 'error', messageKey: 'auth.errors.usernameRequired' };
    }
    return { status: 'success', messageKey: 'auth.validation.usernameOrEmailValid' };
  });

  protected readonly usernameFeedback = computed<LoginFieldFeedback>(() => {
    const value = this.username().trim();
    const show = this.touchedUsername() || this.submitted();
    if (!show) {
      return {
        status: 'default',
        messageKey: 'auth.hints.username',
        params: { min: USERNAME_MIN_LENGTH, max: USERNAME_MAX_LENGTH },
      };
    }
    if (value.length < USERNAME_MIN_LENGTH) {
      return {
        status: 'error',
        messageKey: 'auth.errors.usernameMinLength',
        params: { min: USERNAME_MIN_LENGTH },
      };
    }
    if (value.length > USERNAME_MAX_LENGTH) {
      return {
        status: 'error',
        messageKey: 'auth.validation.usernameMaxLength',
        params: { max: USERNAME_MAX_LENGTH },
      };
    }
    if (/\s/.test(value)) {
      return { status: 'error', messageKey: 'auth.validation.usernameNoSpaces' };
    }
    return { status: 'success', messageKey: 'auth.validation.usernameValid' };
  });

  protected readonly emailFeedback = computed<LoginFieldFeedback>(() => {
    const value = this.email().trim();
    const show = this.touchedEmail() || this.submitted();
    if (!show) {
      return { status: 'default', messageKey: 'auth.hints.email' };
    }
    if (!EMAIL_PATTERN.test(value)) {
      return { status: 'error', messageKey: 'auth.errors.emailInvalid' };
    }
    return { status: 'success', messageKey: 'auth.validation.emailValid' };
  });

  protected readonly passwordFeedback = computed<FieldFeedback>(() => {
    const value = this.password();
    const show = this.touchedPassword() || this.submitted();

    if (this.activeTab() === 'register') {
      return evaluateNewPassword(value, show);
    }

    if (!show) {
      return { status: 'default', messageKey: 'auth.hints.loginPassword' };
    }
    if (!value) {
      return { status: 'error', messageKey: 'auth.errors.passwordRequired' };
    }
    return { status: 'success', messageKey: 'auth.validation.loginPasswordValid' };
  });

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      void this.router.navigate(['/app']);
    }
  }

  protected setTab(tab: AuthTab): void {
    this.activeTab.set(tab);
    this.showPassword.set(false);
    this.submitted.set(false);
    this.touchedUsernameOrEmail.set(false);
    this.touchedUsername.set(false);
    this.touchedEmail.set(false);
    this.touchedPassword.set(false);
    this.clearServerErrors();
  }

  protected onPasswordChange(value: string): void {
    this.clearServerErrors();
    this.password.set(value);
    this.touchedPassword.set(true);
  }

  protected onInput(target: 'usernameOrEmail' | 'username' | 'email', event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.clearServerErrors();
    if (target === 'usernameOrEmail') {
      this.usernameOrEmail.set(value);
      this.touchedUsernameOrEmail.set(true);
    }
    if (target === 'username') {
      this.username.set(value);
      this.touchedUsername.set(true);
    }
    if (target === 'email') {
      this.email.set(value);
      this.touchedEmail.set(true);
    }
  }

  protected onBlur(target: 'usernameOrEmail' | 'username' | 'email' | 'password'): void {
    if (target === 'usernameOrEmail') this.touchedUsernameOrEmail.set(true);
    if (target === 'username') this.touchedUsername.set(true);
    if (target === 'email') this.touchedEmail.set(true);
    if (target === 'password') this.touchedPassword.set(true);
  }

  protected inputClasses(status: FieldStatus): string {
    const base = 'input kf-input kf-input-lg';
    if (status === 'success') return `${base} kf-input-success`;
    if (status === 'warning') return `${base} kf-input-warning`;
    if (status === 'error') return `${base} kf-input-error`;
    return base;
  }

  protected hintClasses(status: FieldStatus): string {
    const base = 'mt-1.5 text-xs leading-snug';
    if (status === 'success') return `${base} text-success`;
    if (status === 'warning') return `${base} text-warning`;
    if (status === 'error') return `${base} text-error`;
    return `${base} text-text-muted`;
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.isSubmitting()) {
      return;
    }

    this.submitted.set(true);
    this.clearServerErrors();

    if (this.activeTab() === 'login') {
      if (
        this.usernameOrEmailFeedback().status === 'error' ||
        this.passwordFeedback().status === 'error'
      ) {
        return;
      }

      this.isSubmitting.set(true);
      try {
        await this.authService.login(this.usernameOrEmail().trim(), this.password());
        await this.router.navigate(['/app']);
      } catch (err) {
        this.handleRequestError(err, 'auth.errors.invalidCredentials');
      } finally {
        this.isSubmitting.set(false);
      }
      return;
    }

    if (
      this.usernameFeedback().status === 'error' ||
      this.emailFeedback().status === 'error' ||
      this.passwordFeedback().status === 'error'
    ) {
      return;
    }

    this.isSubmitting.set(true);
    try {
      await this.authService.register(
        this.username().trim(),
        this.email().trim(),
        this.password(),
      );
      await this.router.navigate(['/app']);
    } catch (err) {
      this.handleRequestError(err, 'auth.errors.registerFailed');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private handleRequestError(err: unknown, fallbackKey: string): void {
    const serverMessage = this.authService.extractErrorMessage(err);
    if (serverMessage) {
      this.serverErrorText.set(serverMessage);
    } else {
      this.serverErrorKey.set(fallbackKey);
    }
  }

  private clearServerErrors(): void {
    this.serverErrorKey.set(null);
    this.serverErrorText.set(null);
  }
}
