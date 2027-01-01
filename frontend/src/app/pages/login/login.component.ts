import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../shared/auth/auth.service';
import { FloatingBgComponent } from '../../shared/components/floating-bg/floating-bg.component';
import { LogoComponent } from '../../shared/components/logo/logo.component';
import {
  FieldFeedback,
  PasswordInputComponent,
  evaluateNewPassword,
} from '../../shared/components/password-input/password-input.component';
import { SvgIconComponent } from '../../shared/components/svg-icon/svg-icon.component';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';
import {
  ValidatedInputComponent,
  evaluateEmail,
} from '../../shared/components/validated-input/validated-input.component';

type AuthTab = 'login' | 'register';

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 50;

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    LogoComponent,
    PasswordInputComponent,
    ValidatedInputComponent,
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

  protected readonly usernameOrEmailFeedback = computed<FieldFeedback>(() => {
    const VALUE = this.usernameOrEmail().trim();
    const SHOW = this.touchedUsernameOrEmail() || this.submitted();
    if (!SHOW) {
      return { status: 'default', messageKey: 'auth.hints.usernameOrEmail' };
    }
    if (!VALUE) {
      return { status: 'error', messageKey: 'auth.errors.usernameRequired' };
    }
    return { status: 'success', messageKey: 'auth.validation.usernameOrEmailValid' };
  });

  protected readonly usernameFeedback = computed<FieldFeedback>(() => {
    const VALUE = this.username().trim();
    const SHOW = this.touchedUsername() || this.submitted();
    if (!SHOW) {
      return {
        status: 'default',
        messageKey: 'auth.hints.username',
        params: { min: USERNAME_MIN_LENGTH, max: USERNAME_MAX_LENGTH },
      };
    }
    if (VALUE.length < USERNAME_MIN_LENGTH) {
      return {
        status: 'error',
        messageKey: 'auth.errors.usernameMinLength',
        params: { min: USERNAME_MIN_LENGTH },
      };
    }
    if (VALUE.length > USERNAME_MAX_LENGTH) {
      return {
        status: 'error',
        messageKey: 'auth.validation.usernameMaxLength',
        params: { max: USERNAME_MAX_LENGTH },
      };
    }
    if (/\s/.test(VALUE)) {
      return { status: 'error', messageKey: 'auth.validation.usernameNoSpaces' };
    }
    return { status: 'success', messageKey: 'auth.validation.usernameValid' };
  });

  protected readonly emailFeedback = computed<FieldFeedback>(() =>
    evaluateEmail(this.email(), this.touchedEmail() || this.submitted()),
  );

  protected readonly passwordFeedback = computed<FieldFeedback>(() => {
    const VALUE = this.password();
    const SHOW = this.touchedPassword() || this.submitted();

    if (this.activeTab() === 'register') {
      return evaluateNewPassword(VALUE, SHOW);
    }

    if (!SHOW) {
      return { status: 'default', messageKey: 'auth.hints.loginPassword' };
    }
    if (!VALUE) {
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

  protected onFieldChange(target: 'usernameOrEmail' | 'username' | 'email' | 'password', value: string): void {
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
    if (target === 'password') {
      this.password.set(value);
      this.touchedPassword.set(true);
    }
  }

  protected onBlur(target: 'usernameOrEmail' | 'username' | 'email' | 'password'): void {
    if (target === 'usernameOrEmail') this.touchedUsernameOrEmail.set(true);
    if (target === 'username') this.touchedUsername.set(true);
    if (target === 'email') this.touchedEmail.set(true);
    if (target === 'password') this.touchedPassword.set(true);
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
    const SERVER_MESSAGE = this.authService.extractErrorMessage(err);
    if (SERVER_MESSAGE) {
      this.serverErrorText.set(SERVER_MESSAGE);
    } else {
      this.serverErrorKey.set(fallbackKey);
    }
  }

  private clearServerErrors(): void {
    this.serverErrorKey.set(null);
    this.serverErrorText.set(null);
  }
}
