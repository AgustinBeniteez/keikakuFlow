import { Injectable, computed, effect, signal } from '@angular/core';

export interface ShortcutBinding {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  meta?: boolean;
}

export interface AppShortcuts {
  search: ShortcutBinding;
}

const STORAGE_KEY = 'keikakuflow_shortcuts';

const DEFAULT_SHORTCUTS: AppShortcuts = {
  search: {
    key: 'k',
    ctrl: true,
  },
};

/** Gestión centralizada y persistente de atajos de teclado configurables. */
@Injectable({
  providedIn: 'root',
})
export class KeyboardShortcutsService {
  readonly shortcuts = signal<AppShortcuts>(this.loadInitialShortcuts());

  readonly searchShortcut = computed(() => this.shortcuts().search);
  readonly searchLabel = computed(() => this.formatBinding(this.searchShortcut()));

  constructor() {
    effect(() => {
      if (typeof window === 'undefined') {
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.shortcuts()));
    });
  }

  setSearchShortcut(binding: ShortcutBinding): void {
    this.shortcuts.update((current) => ({
      ...current,
      search: {
        ...binding,
        key: binding.key.trim().toLowerCase(),
      },
    }));
  }

  resetShortcuts(): void {
    this.shortcuts.set(DEFAULT_SHORTCUTS);
  }

  matches(event: KeyboardEvent, binding: ShortcutBinding): boolean {
    return (
      event.key.toLowerCase() === binding.key.toLowerCase() &&
      event.ctrlKey === Boolean(binding.ctrl) &&
      event.altKey === Boolean(binding.alt) &&
      event.shiftKey === Boolean(binding.shift) &&
      event.metaKey === Boolean(binding.meta)
    );
  }

  formatBinding(binding: ShortcutBinding): string {
    const parts: string[] = [];
    if (binding.ctrl) parts.push('Ctrl');
    if (binding.meta) parts.push('Cmd');
    if (binding.alt) parts.push('Alt');
    if (binding.shift) parts.push('Shift');

    const keyLabel = binding.key.length === 1 ? binding.key.toUpperCase() : binding.key;
    parts.push(keyLabel);
    return parts.join(' ');
  }

  private loadInitialShortcuts(): AppShortcuts {
    if (typeof window === 'undefined') {
      return DEFAULT_SHORTCUTS;
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SHORTCUTS;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<AppShortcuts>;
      if (parsed.search?.key) {
        return {
          search: {
            key: String(parsed.search.key).toLowerCase(),
            ctrl: Boolean(parsed.search.ctrl),
            alt: Boolean(parsed.search.alt),
            shift: Boolean(parsed.search.shift),
            meta: Boolean(parsed.search.meta),
          },
        };
      }
    } catch {
      // Ignora JSON inválido y usa los valores por defecto.
    }

    return DEFAULT_SHORTCUTS;
  }
}
