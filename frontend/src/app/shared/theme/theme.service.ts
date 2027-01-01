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
    const PREF = this.preference();
    if (PREF === 'system') {
      return this.systemPrefersDark() ? 'dark' : 'light';
    }
    return PREF;
  });

  constructor() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const MEDIA = window.matchMedia('(prefers-color-scheme: dark)');
      const ON_CHANGE = (event: MediaQueryListEvent) => {
        this.systemPrefersDark.set(event.matches);
      };
      MEDIA.addEventListener?.('change', ON_CHANGE);
    }

    effect(() => {
      const CURRENT = this.theme();
      const ROOT = document.documentElement;
      ROOT.classList.toggle('dark', CURRENT === 'dark');
      ROOT.setAttribute('data-theme', DAISY_THEMES[CURRENT]);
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
    const SAVED = localStorage.getItem(this.STORAGE_KEY);
    if (SAVED === 'light' || SAVED === 'dark' || SAVED === 'system') {
      return SAVED;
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
