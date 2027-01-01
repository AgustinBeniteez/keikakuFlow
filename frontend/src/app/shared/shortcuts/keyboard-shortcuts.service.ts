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
  newNote: ShortcutBinding;
  newSprint: ShortcutBinding;
}

export type ShortcutAction = keyof AppShortcuts;

const STORAGE_KEY = 'keikakuflow_shortcuts';

const DEFAULT_SHORTCUTS: AppShortcuts = {
  search: {
    key: 'k',
    ctrl: true,
  },
  newNote: {
    key: 'n',
    ctrl: true,
    alt: true,
  },
  newSprint: {
    key: 'n',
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
  readonly newNoteShortcut = computed(() => this.shortcuts().newNote);
  readonly newSprintShortcut = computed(() => this.shortcuts().newSprint);
  readonly searchLabel = computed(() => this.formatBinding(this.searchShortcut()));
  readonly searchKeys = computed(() => this.getKeys(this.searchShortcut()));

  constructor() {
    effect(() => {
      if (typeof window === 'undefined') {
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.shortcuts()));
    });
  }

  setShortcut(action: ShortcutAction, binding: ShortcutBinding): void {
    this.shortcuts.update((current) => ({
      ...current,
      [action]: {
        ...binding,
        key: binding.key.trim().toLowerCase(),
      },
    }));
  }

  setSearchShortcut(binding: ShortcutBinding): void {
    this.setShortcut('search', binding);
  }

  resetShortcuts(): void {
    this.shortcuts.set(DEFAULT_SHORTCUTS);
  }

  applyRemoteShortcuts(raw: Partial<AppShortcuts> | null | undefined): void {
    if (!raw) {
      return;
    }
    this.shortcuts.set({
      search: this.normalizeBinding(raw.search) ?? DEFAULT_SHORTCUTS.search,
      newNote: this.normalizeBinding(raw.newNote) ?? DEFAULT_SHORTCUTS.newNote,
      newSprint: this.normalizeBinding(raw.newSprint) ?? DEFAULT_SHORTCUTS.newSprint,
    });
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

  getKeys(binding: ShortcutBinding): string[] {
    const PARTS: string[] = [];
    if (binding.ctrl) PARTS.push('Ctrl');
    if (binding.meta) PARTS.push('Cmd');
    if (binding.alt) PARTS.push('Alt');
    if (binding.shift) PARTS.push('Shift');

    const KEY_LABEL = binding.key.length === 1 ? binding.key.toUpperCase() : binding.key;
    PARTS.push(KEY_LABEL);
    return PARTS;
  }

  formatBinding(binding: ShortcutBinding, separator = ' '): string {
    return this.getKeys(binding).join(separator);
  }

  private loadInitialShortcuts(): AppShortcuts {
    if (typeof window === 'undefined') {
      return DEFAULT_SHORTCUTS;
    }

    const RAW = localStorage.getItem(STORAGE_KEY);
    if (!RAW) {
      return DEFAULT_SHORTCUTS;
    }

    try {
      const PARSED = JSON.parse(RAW) as Partial<AppShortcuts>;
      return {
        search: this.normalizeBinding(PARSED.search) ?? DEFAULT_SHORTCUTS.search,
        newNote: this.normalizeBinding(PARSED.newNote) ?? DEFAULT_SHORTCUTS.newNote,
        newSprint: this.normalizeBinding(PARSED.newSprint) ?? DEFAULT_SHORTCUTS.newSprint,
      };
    } catch {
      // Ignora JSON inválido y usa los valores por defecto.
    }

    return DEFAULT_SHORTCUTS;
  }

  private normalizeBinding(raw: Partial<ShortcutBinding> | undefined): ShortcutBinding | null {
    if (!raw?.key) {
      return null;
    }
    return {
      key: String(raw.key).toLowerCase(),
      ctrl: Boolean(raw.ctrl),
      alt: Boolean(raw.alt),
      shift: Boolean(raw.shift),
      meta: Boolean(raw.meta),
    };
  }
}
