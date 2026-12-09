import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import esTranslations from '../../../../public/assets/i18n/es.json';
import { LanguageService } from '../../shared/language/language.service';
import { ThemeService } from '../../shared/theme/theme.service';
import { CurrentUserService } from '../../shared/user/current-user.service';
import { SettingsPageComponent } from './settings-page.component';

describe('SettingsPageComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-theme');

    await TestBed.configureTestingModule({
      imports: [SettingsPageComponent],
      providers: [
        provideRouter([]),
        provideTranslateService({
          lang: 'es',
          fallbackLang: 'es',
        }),
      ],
    }).compileComponents();

    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('es', esTranslations, true);
  });

  it('should render profile, appearance, language, and keyboard shortcuts sections', () => {
    const fixture = TestBed.createComponent(SettingsPageComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Personaliza tu Perfil');
    expect(text).toContain('Perfil público');
    expect(text).toContain('Apariencia');
    expect(text).toContain('Idioma y región');
    expect(text).toContain('Atajos de teclado');
  });

  it('should switch theme between light, dark, and system', () => {
    const themeService = TestBed.inject(ThemeService);
    const fixture = TestBed.createComponent(SettingsPageComponent);
    fixture.detectChanges();

    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('#settings-appearance button'),
    ) as HTMLButtonElement[];
    expect(buttons.length).toBe(3);

    buttons[1].click();
    TestBed.flushEffects();
    fixture.detectChanges();
    expect(themeService.preference()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    buttons[0].click();
    TestBed.flushEffects();
    fixture.detectChanges();
    expect(themeService.preference()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    buttons[2].click();
    TestBed.flushEffects();
    fixture.detectChanges();
    expect(themeService.preference()).toBe('system');
  });

  it('should update language and save profile changes to CurrentUserService', () => {
    const languageService = TestBed.inject(LanguageService);
    const userService = TestBed.inject(CurrentUserService);
    const fixture = TestBed.createComponent(SettingsPageComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const displayNameInput = el.querySelector('#kf-settings-display-name') as HTMLInputElement;
    const usernameInput = el.querySelector('#kf-settings-username') as HTMLInputElement;
    const bioInput = el.querySelector('#kf-settings-bio') as HTMLTextAreaElement;

    displayNameInput.value = 'Agustín Benítez';
    displayNameInput.dispatchEvent(new Event('input'));
    usernameInput.value = 'agustin_benitez';
    usernameInput.dispatchEvent(new Event('input'));
    bioInput.value = 'Diseñando sistemas claros';
    bioInput.dispatchEvent(new Event('input'));

    const saveBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Guardar cambios'),
    );
    saveBtn?.click();
    fixture.detectChanges();

    expect(userService.user()?.displayName).toBe('Agustín Benítez');
    expect(userService.user()?.username).toBe('agustin_benitez');
    expect(userService.user()?.bio).toBe('Diseñando sistemas claros');

    const langSelect = el.querySelector('#kf-settings-language') as HTMLSelectElement;
    langSelect.value = 'en';
    langSelect.dispatchEvent(new Event('change'));
    expect(languageService.currentLang()).toBe('en');
  });
});
