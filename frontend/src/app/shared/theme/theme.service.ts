import { Injectable, signal, effect } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const DAISY_THEMES: Record<ThemeMode, string> = {
  light: 'keikaku-light',
  dark: 'keikaku-dark',
};

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly STORAGE_KEY = 'keikakuflow_theme';

  readonly theme = signal<ThemeMode>(this.getInitialTheme());

  constructor() {
    effect(() => {
      const current = this.theme();
      const root = document.documentElement;
      root.classList.toggle('dark', current === 'dark');
      root.setAttribute('data-theme', DAISY_THEMES[current]);
      localStorage.setItem(this.STORAGE_KEY, current);
    });
  }

  toggle(): void {
    this.theme.update((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  setTheme(mode: ThemeMode): void {
    this.theme.set(mode);
  }

  private getInitialTheme(): ThemeMode {
    if (typeof window === 'undefined') {
      return 'light';
    }
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
