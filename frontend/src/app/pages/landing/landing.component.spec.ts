import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../shared/language/language.service';
import { ThemeService } from '../../shared/theme/theme.service';
import { LandingComponent } from './landing.component';
import esTranslations from '../../../../public/assets/i18n/es.json';
import enTranslations from '../../../../public/assets/i18n/en.json';
import jaTranslations from '../../../../public/assets/i18n/ja.json';

describe('LandingComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LandingComponent],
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
    translate.setTranslation('en', enTranslations, true);
    translate.setTranslation('ja', jaTranslations, true);
  });

  it('should render landing sections and reuse kf-logo in es', () => {
    const languageService = TestBed.inject(LanguageService);
    languageService.setLanguage('es');

    const fixture = TestBed.createComponent(LandingComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('kf-logo').length).toBeGreaterThanOrEqual(2);
    expect(el.textContent).toContain('Menos caos. Más flow.');
    expect(el.textContent).toContain('Notas y pizarras');
    expect(el.textContent).toContain('Tu próximo proyecto empieza aquí.');
  });

  it('should switch preview image between light and dark themes', () => {
    const themeService = TestBed.inject(ThemeService);
    const fixture = TestBed.createComponent(LandingComponent);

    themeService.setTheme('light');
    fixture.detectChanges();
    const img: HTMLImageElement | null = fixture.nativeElement.querySelector('#preview img');
    expect(img?.getAttribute('src')).toBe('assets/images/preview-light.webp');

    themeService.setTheme('dark');
    fixture.detectChanges();
    expect(img?.getAttribute('src')).toBe('assets/images/preview-dark.webp');
  });

  it('should update copy when switching language to en and ja', () => {
    const languageService = TestBed.inject(LanguageService);
    const fixture = TestBed.createComponent(LandingComponent);

    languageService.setLanguage('en');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Less chaos. More flow.');
    expect(fixture.nativeElement.textContent).toContain('Notes and boards');

    languageService.setLanguage('ja');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('迷いを減らし、流れを生む。');
    expect(fixture.nativeElement.textContent).toContain('ノートとボード');
  });
});
