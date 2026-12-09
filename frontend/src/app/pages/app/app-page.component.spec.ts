import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import esTranslations from '../../../../public/assets/i18n/es.json';
import { AppPageComponent } from './app-page.component';

describe('AppPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppPageComponent],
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

  it('should render kf-navbar at the top of the app page', () => {
    const fixture = TestBed.createComponent(AppPageComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('kf-navbar')).toBeTruthy();
    expect(el.querySelector('main')).toBeTruthy();
  });
});
