import { ChangeDetectionStrategy, Component, ViewChild, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ExcalidrawComponent,
  ExcalidrawSnapshot,
} from '../../shared/components/excalidraw/excalidraw.component';
import { ThemeService } from '../../shared/theme/theme.service';

/** Ruta de prueba aislada (/excalidraw-test) para validar el wrapper de Excalidraw. */
@Component({
  selector: 'app-excalidraw-test-page',
  standalone: true,
  imports: [RouterLink, ExcalidrawComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="h-screen w-screen flex flex-col overflow-hidden bg-surface-page text-text-main">
      <header
        class="flex items-center justify-between gap-3 px-4 py-2 border-b border-border-subtle bg-surface-card text-sm shrink-0"
      >
        <div class="flex items-center gap-3">
          <a routerLink="/" class="btn btn-ghost btn-xs">← Inicio</a>
          <span class="font-semibold">KeikakuFlow · Prueba Excalidraw</span>
          <span class="badge badge-outline badge-sm">
            {{ elementsCount() }} elementos
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button type="button" (click)="themeService.toggle()" class="btn btn-ghost btn-xs">
            Tema: {{ themeService.theme() }}
          </button>
          <button type="button" (click)="onSave()" class="btn btn-primary btn-xs">
            Guardar JSON (consola)
          </button>
        </div>
      </header>

      <main class="flex-1 relative min-h-0">
        <kf-excalidraw
          #canvas
          [theme]="themeService.theme()"
          (diagramChange)="onDiagramChange($event)"
        />
      </main>
    </div>
  `,
})
export class ExcalidrawTestPageComponent {
  @ViewChild('canvas') private readonly canvas?: ExcalidrawComponent;

  protected readonly themeService = inject(ThemeService);
  protected readonly elementsCount = signal(0);

  protected onDiagramChange(snapshot: ExcalidrawSnapshot): void {
    this.elementsCount.set(snapshot.elements.length);
  }

  protected onSave(): void {
    const snapshot = this.canvas?.getSnapshot();
    console.log('[ExcalidrawTest] Diagrama JSON:', JSON.stringify(snapshot ?? { elements: [] }));
  }
}
