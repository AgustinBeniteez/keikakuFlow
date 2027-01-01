import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  effect,
  input,
  output,
} from '@angular/core';
import { Excalidraw } from '@excalidraw/excalidraw';
import * as React from 'react';
import { Root, createRoot } from 'react-dom/client';

export interface ExcalidrawSnapshot {
  elements: readonly unknown[];
  viewBackgroundColor?: string;
}

/**
 * Wrapper Angular para el componente React de Excalidraw.
 * Monta el lienzo con React 18 createRoot sin necesidad de JSX/TSX.
 */
@Component({
  selector: 'kf-excalidraw',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full h-full relative',
  },
  template: `
    <div #container class="w-full h-full absolute inset-0"></div>
  `,
})
export class ExcalidrawComponent implements AfterViewInit, OnDestroy {
  @ViewChild('container', { static: true })
  private readonly container!: ElementRef<HTMLDivElement>;

  /** Tema visual del lienzo ('light' | 'dark'). */
  readonly theme = input<'light' | 'dark'>('dark');

  /** Elementos iniciales cargados desde backend (si existen). */
  readonly initialElements = input<readonly unknown[]>([]);

  /** Emite cada cambio del diagrama (elementos y color de fondo). */
  readonly diagramChange = output<ExcalidrawSnapshot>();

  private root: Root | null = null;
  private excalidrawApi: any = null;
  private pendingDiagramData: string | null = null;
  private latestSnapshot: ExcalidrawSnapshot = { elements: [] };
  private latestFiles: Record<string, unknown> = {};

  constructor() {
    effect(() => {
      const CURRENT_THEME = this.theme();
      if (this.root) {
        this.renderExcalidraw(CURRENT_THEME);
      }
    });
  }

  ngAfterViewInit(): void {
    this.root = createRoot(this.container.nativeElement);
    this.renderExcalidraw(this.theme());
  }

  ngOnDestroy(): void {
    if (this.root) {
      this.root.unmount();
      this.root = null;
    }
  }

  /** Devuelve el último estado serializable listo para guardar en backend. */
  getSnapshot(): ExcalidrawSnapshot {
    return this.latestSnapshot;
  }

  /** Devuelve el diagrama en formato JSON listo para enviar al backend. */
  getDiagramJson(): string {
    return JSON.stringify({
      elements: this.latestSnapshot.elements,
      appState: {
        viewBackgroundColor: this.latestSnapshot.viewBackgroundColor,
      },
      files: this.latestFiles,
    });
  }

  /** Carga en el lienzo un diagrama JSON recibido desde el backend. */
  loadDiagram(diagramData: string): void {
    try {
      const PARSED = JSON.parse(diagramData);
      const ELEMENTS = Array.isArray(PARSED?.elements) ? PARSED.elements : [];
      const APP_STATE = PARSED?.appState && typeof PARSED.appState === 'object' ? PARSED.appState : {};

      this.latestSnapshot = {
        elements: ELEMENTS,
        viewBackgroundColor: APP_STATE.viewBackgroundColor,
      };
      this.latestFiles = PARSED?.files && typeof PARSED.files === 'object' ? PARSED.files : {};

      if (this.excalidrawApi) {
        this.pendingDiagramData = null;
        this.excalidrawApi.updateScene({
          elements: ELEMENTS,
          appState: APP_STATE,
        });
      } else {
        this.pendingDiagramData = diagramData;
      }
    } catch {
      // Si el JSON viene vacío o inválido, dejamos el lienzo limpio.
    }
  }

  private renderExcalidraw(theme: 'light' | 'dark'): void {
    if (!this.root) {
      return;
    }

    const ELEMENT = React.createElement(Excalidraw, {
      theme,
      excalidrawAPI: (api: any) => {
        this.excalidrawApi = api;
        if (this.pendingDiagramData) {
          this.loadDiagram(this.pendingDiagramData);
        }
      },
      initialData: {
        elements: this.initialElements() as never[],
        appState: {
          theme,
        },
      },
      onChange: (
        elements: readonly unknown[],
        appState: { viewBackgroundColor?: string },
        files?: Record<string, unknown>,
      ) => {
        this.latestSnapshot = {
          elements,
          viewBackgroundColor: appState?.viewBackgroundColor,
        };
        if (files) {
          this.latestFiles = files;
        }
        this.diagramChange.emit(this.latestSnapshot);
      },
    });

    this.root.render(ELEMENT);
  }
}
