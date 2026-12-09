import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-theme');
  });

  it('should sync .dark class and DaisyUI data-theme attribute', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('light');
    TestBed.flushEffects();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.getAttribute('data-theme')).toBe('keikaku-light');

    service.setTheme('dark');
    TestBed.flushEffects();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('keikaku-dark');

    service.setTheme('system');
    TestBed.flushEffects();
    expect(service.preference()).toBe('system');
    expect(localStorage.getItem('keikakuflow_theme')).toBe('system');
  });
});
