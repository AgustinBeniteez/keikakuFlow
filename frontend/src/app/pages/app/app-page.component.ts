import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

/** Página principal de la aplicación (shell inicial con la barra de navegación superior). */
@Component({
  selector: 'app-page',
  standalone: true,
  imports: [NavbarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="min-h-screen bg-surface-page text-text-main transition-colors duration-200 flex flex-col"
    >
      <kf-navbar homeRoute="/app" />
      <main class="flex-1"></main>
    </div>
  `,
})
export class AppPageComponent {}
