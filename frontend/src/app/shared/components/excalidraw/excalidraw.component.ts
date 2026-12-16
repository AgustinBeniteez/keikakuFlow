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
  private latestSnapshot: ExcalidrawSnapshot = { elements: [] };

  constructor() {
    effect(() => {
      const currentTheme = this.theme();
      if (this.root) {
        this.renderExcalidraw(currentTheme);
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

  private renderExcalidraw(theme: 'light' | 'dark'): void {
    if (!this.root) {
      return;
    }

    const element = React.createElement(Excalidraw, {
      theme,
      initialData: {
        elements: this.initialElements() as never[],
        appState: {
          theme,
        },
      },
      onChange: (elements: readonly unknown[], appState: { viewBackgroundColor?: string }) => {
        this.latestSnapshot = {
          elements,
          viewBackgroundColor: appState?.viewBackgroundColor,
        };
        this.diagramChange.emit(this.latestSnapshot);
      },
    });

    this.root.render(element);
  }
}
