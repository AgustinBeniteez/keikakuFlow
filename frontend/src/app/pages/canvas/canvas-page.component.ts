import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../shared/auth/auth.service';
import { CanvasBoardComponent } from '../../shared/components/canvas-board/canvas-board.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

interface CreatedProjectHub {
  id: number;
  categories: {
    channels: {
      id: number;
      type: string;
    }[];
  }[];
}

/** Página de prueba (/canvas) para probar el componente kf-canvas-board con cualquier projectId y channelId. */
@Component({
  selector: 'app-canvas-page',
  standalone: true,
  imports: [FormsModule, NavbarComponent, CanvasBoardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="h-screen w-screen flex flex-col overflow-hidden bg-surface-page text-text-main">
      <kf-navbar homeRoute="/app" (logoutClick)="onLogout()" />

      <div
        class="flex flex-wrap items-center gap-3 px-4 py-2 border-b border-border-subtle bg-surface-subtle text-xs shrink-0"
      >
        <label class="flex items-center gap-1.5">
          <span>Project ID:</span>
          <input
            type="number"
            min="1"
            [(ngModel)]="projectIdInput"
            class="input input-xs input-bordered w-20"
          />
        </label>

        <label class="flex items-center gap-1.5">
          <span>Channel ID:</span>
          <input
            type="number"
            min="1"
            [(ngModel)]="channelIdInput"
            class="input input-xs input-bordered w-20"
          />
        </label>

        <button type="button" (click)="openCanvas()" class="btn btn-primary btn-xs">
          Abrir pizarra
        </button>

        <button
          type="button"
          (click)="createTestProject()"
          [disabled]="creating()"
          class="btn btn-outline btn-xs"
        >
          {{ creating() ? 'Creando...' : 'Crear proyecto de prueba' }}
        </button>

        @if (message()) {
          <span class="text-text-muted">{{ message() }}</span>
        }
      </div>

      <main class="flex-1 min-h-0">
        <kf-canvas-board [projectId]="projectId()" [channelId]="channelId()" />
      </main>
    </div>
  `,
})
export class CanvasPageComponent {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected projectIdInput = 1;
  protected channelIdInput = 1;

  protected readonly projectId = signal(1);
  protected readonly channelId = signal(1);
  protected readonly creating = signal(false);
  protected readonly message = signal('');

  protected openCanvas(): void {
    this.projectId.set(Number(this.projectIdInput) || 1);
    this.channelId.set(Number(this.channelIdInput) || 1);
  }

  protected async createTestProject(): Promise<void> {
    this.creating.set(true);
    this.message.set('');

    try {
      const hub = await firstValueFrom(
        this.http.post<CreatedProjectHub>('http://localhost:8081/api/projects', {
          name: 'Proyecto Prueba Canvas',
          description: 'Proyecto creado para probar Excalidraw',
        }),
      );

      let canvasChannelId = 0;
      for (const category of hub.categories) {
        for (const channel of category.channels) {
          if (channel.type === 'CANVAS') {
            canvasChannelId = channel.id;
            break;
          }
        }
      }

      this.projectIdInput = hub.id;
      this.channelIdInput = canvasChannelId;
      this.projectId.set(hub.id);
      this.channelId.set(canvasChannelId);
      this.message.set(`Proyecto #${hub.id} creado (canal CANVAS #${canvasChannelId})`);
    } catch (err) {
      if (err instanceof HttpErrorResponse) {
        const apiMsg = err.error?.message || err.error?.mensaje;
        this.message.set(apiMsg || 'No se pudo crear el proyecto de prueba');
      } else {
        this.message.set('No se pudo crear el proyecto de prueba');
      }
    } finally {
      this.creating.set(false);
    }
  }

  protected async onLogout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}
