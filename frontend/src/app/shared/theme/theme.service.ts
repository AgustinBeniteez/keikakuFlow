import { Injectable, computed, effect, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';
export type ThemePreference = ThemeMode | 'system';

const DAISY_THEMES: Record<ThemeMode, string> = {
  light: 'keikaku-light',
  dark: 'keikaku-dark',
};

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly STORAGE_KEY = 'keikakuflow_theme';
  private readonly systemPrefersDark = signal<boolean>(this.readSystemDark());

  readonly preference = signal<ThemePreference>(this.getInitialPreference());
  readonly theme = computed<ThemeMode>(() => {
    const pref = this.preference();
    if (pref === 'system') {
      return this.systemPrefersDark() ? 'dark' : 'light';
    }
    return pref;
  });

  constructor() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = (event: MediaQueryListEvent) => {
        this.systemPrefersDark.set(event.matches);
      };
      media.addEventListener?.('change', onChange);
    }

    effect(() => {
      const current = this.theme();
      const root = document.documentElement;
      root.classList.toggle('dark', current === 'dark');
      root.setAttribute('data-theme', DAISY_THEMES[current]);
      localStorage.setItem(this.STORAGE_KEY, this.preference());
    });
  }

  toggle(): void {
    this.preference.set(this.theme() === 'dark' ? 'light' : 'dark');
  }

  setTheme(mode: ThemePreference): void {
    this.preference.set(mode);
  }

  private getInitialPreference(): ThemePreference {
    if (typeof window === 'undefined') {
      return 'light';
    }
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
    return 'system';
  }

  private readSystemDark(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}
