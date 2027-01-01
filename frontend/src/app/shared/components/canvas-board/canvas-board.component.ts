import {
  ChangeDetectionStrategy,
  Component,
  ViewChild,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { CanvasService } from '../../canvas/canvas.service';
import { ThemeService } from '../../theme/theme.service';
import { ExcalidrawComponent } from '../excalidraw/excalidraw.component';

/**
 * Componente reutilizable de pizarra conectada al backend.
 * Carga y guarda el diagrama usando projectId y channelId.
 */
@Component({
  selector: 'kf-canvas-board',
  standalone: true,
  imports: [ExcalidrawComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex flex-col w-full h-full min-h-0',
  },
  template: `
    <div
      class="flex items-center justify-between gap-3 px-4 py-2 border-b border-border-subtle bg-surface-card text-sm shrink-0"
    >
      <div class="flex items-center gap-2 min-w-0">
        <span class="font-semibold truncate">{{ title() }}</span>
        @if (statusMessage()) {
          <span class="text-xs text-text-muted">{{ statusMessage() }}</span>
        }
        @if (errorMessage()) {
          <span class="text-xs text-error">{{ errorMessage() }}</span>
        }
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          (click)="loadCanvas()"
          [disabled]="loading()"
          class="btn btn-ghost btn-xs"
        >
          Recargar
        </button>
        <button
          type="button"
          (click)="saveCanvas()"
          [disabled]="saving() || loading()"
          class="btn btn-primary btn-xs"
        >
          {{ saving() ? 'Guardando...' : 'Guardar' }}
        </button>
      </div>
    </div>

    <div class="flex-1 relative min-h-0">
      <kf-excalidraw #canvas [theme]="themeService.theme()" />
    </div>
  `,
})
export class CanvasBoardComponent {
  @ViewChild('canvas') private readonly canvas?: ExcalidrawComponent;

  private readonly canvasService = inject(CanvasService);
  protected readonly themeService = inject(ThemeService);

  readonly projectId = input.required<number>();
  readonly channelId = input.required<number>();

  protected readonly title = signal('Pizarra');
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly statusMessage = signal('');
  protected readonly errorMessage = signal('');

  constructor() {
    effect(() => {
      const P_ID = this.projectId();
      const C_ID = this.channelId();
      if (P_ID > 0 && C_ID > 0) {
        void this.loadCanvas();
      }
    });
  }

  async loadCanvas(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');
    this.statusMessage.set('Cargando...');

    try {
      const DATA = await this.canvasService.getCanvas(this.projectId(), this.channelId());
      this.title.set(DATA.title || 'Pizarra');
      this.canvas?.loadDiagram(DATA.diagramData);
      this.statusMessage.set('Cargado');
    } catch (err) {
      this.statusMessage.set('');
      this.errorMessage.set(this.readError(err, 'No se pudo cargar la pizarra'));
    } finally {
      this.loading.set(false);
    }
  }

  async saveCanvas(): Promise<void> {
    if (!this.canvas) {
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');
    this.statusMessage.set('');

    try {
      const DIAGRAM_JSON = this.canvas.getDiagramJson();
      const SAVED = await this.canvasService.saveCanvas(
        this.projectId(),
        this.channelId(),
        this.title(),
        DIAGRAM_JSON,
      );
      this.title.set(SAVED.title || this.title());
      this.statusMessage.set('Guardado');
    } catch (err) {
      this.errorMessage.set(this.readError(err, 'No se pudo guardar la pizarra'));
    } finally {
      this.saving.set(false);
    }
  }

  private readError(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const API_MSG = err.error?.message || err.error?.mensaje;
      if (API_MSG) {
        return API_MSG;
      }
    }
    return fallback;
  }
}
