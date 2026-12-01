import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LogoComponent } from '../../shared/components/logo/logo.component';
import { SvgIconComponent } from '../../shared/components/svg-icon/svg-icon.component';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';
import { FloatingBgComponent } from '../../shared/components/floating-bg/floating-bg.component';

type AuthTab = 'login' | 'register';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, TranslatePipe, LogoComponent, SvgIconComponent, ThemeToggleComponent, FloatingBgComponent],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly route = inject(ActivatedRoute, { optional: true });

  protected readonly activeTab = signal<AuthTab>(
    this.route?.snapshot.queryParamMap.get('tab') === 'register' ? 'register' : 'login',
  );
  protected readonly showPassword = signal(false);

  protected setTab(tab: AuthTab): void {
    this.activeTab.set(tab);
    this.showPassword.set(false);
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
  }
}
