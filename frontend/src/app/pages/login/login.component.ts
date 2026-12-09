import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LogoComponent } from '../../shared/components/logo/logo.component';
import { SvgIconComponent } from '../../shared/components/svg-icon/svg-icon.component';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';
import { FloatingBgComponent } from '../../shared/components/floating-bg/floating-bg.component';
import { AuthService } from '../../shared/auth/auth.service';

type AuthTab = 'login' | 'register';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, TranslatePipe, LogoComponent, SvgIconComponent, ThemeToggleComponent, FloatingBgComponent],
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

  protected readonly isSubmitting = signal(false);
  protected readonly errorKey = signal<string | null>(null);
  protected readonly errorText = signal<string | null>(null);

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      void this.router.navigate(['/app']);
    }
  }

  protected setTab(tab: AuthTab): void {
    this.activeTab.set(tab);
    this.showPassword.set(false);
    this.clearErrors();
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  protected onInput(target: 'usernameOrEmail' | 'username' | 'email' | 'password', event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.clearErrors();
    if (target === 'usernameOrEmail') this.usernameOrEmail.set(value);
    if (target === 'username') this.username.set(value);
    if (target === 'email') this.email.set(value);
    if (target === 'password') this.password.set(value);
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.isSubmitting()) {
      return;
    }

    this.clearErrors();
    const pass = this.password();

    if (this.activeTab() === 'login') {
      const identificador = this.usernameOrEmail().trim();
      if (!identificador) {
        this.errorKey.set('auth.errors.usernameRequired');
        return;
      }
      if (!pass) {
        this.errorKey.set('auth.errors.passwordRequired');
        return;
      }

      this.isSubmitting.set(true);
      try {
        await this.authService.login(identificador, pass);
        await this.router.navigate(['/app']);
      } catch (err) {
        this.handleRequestError(err, 'auth.errors.invalidCredentials');
      } finally {
        this.isSubmitting.set(false);
      }
      return;
    }

    const user = this.username().trim();
    const mail = this.email().trim();
    if (user.length < 3) {
      this.errorKey.set('auth.errors.usernameMinLength');
      return;
    }
    if (!mail || !mail.includes('@')) {
      this.errorKey.set('auth.errors.emailInvalid');
      return;
    }
    if (pass.length < 8) {
      this.errorKey.set('auth.errors.passwordMinLength');
      return;
    }

    this.isSubmitting.set(true);
    try {
      await this.authService.register(user, mail, pass);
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
      this.errorText.set(serverMessage);
    } else {
      this.errorKey.set(fallbackKey);
    }
  }

  private clearErrors(): void {
    this.errorKey.set(null);
    this.errorText.set(null);
  }
}
