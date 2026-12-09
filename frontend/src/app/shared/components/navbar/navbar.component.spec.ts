import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import esTranslations from '../../../../../public/assets/i18n/es.json';
import { ProjectsService } from '../../projects/projects.service';
import { KeyboardShortcutsService } from '../../shortcuts/keyboard-shortcuts.service';
import { CurrentUserService } from '../../user/current-user.service';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([{ path: 'settings', component: NavbarComponent }]),
        provideTranslateService({
          lang: 'es',
          fallbackLang: 'es',
        }),
      ],
    }).compileComponents();

    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('es', esTranslations, true);
  });

  it('should render kf-logo, project switcher and user menu without theme toggle', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('kf-logo')).toBeTruthy();
    expect(el.querySelector('kf-project-switcher')).toBeTruthy();
    expect(el.querySelector('kf-theme-toggle')).toBeNull();
    expect(el.querySelector('kf-navbar-user-menu')).toBeTruthy();
  });

  it('should navigate to /settings when clicking top-right account settings button', () => {
    const router = TestBed.inject(Router);
    let navigatedTo: unknown[] | null = null;
    router.navigate = ((commands: unknown[]) => {
      navigatedTo = commands;
      return Promise.resolve(true);
    }) as typeof router.navigate;

    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();

    const settingsBtn: HTMLButtonElement | null = fixture.nativeElement.querySelector(
      'button[aria-label="Ajustes de cuenta"]',
    );
    expect(settingsBtn).toBeTruthy();
    settingsBtn?.click();

    expect(navigatedTo).toEqual(['/settings']);
  });

  it('should display projects from ProjectsService and highlight active project', () => {
    const projectsService = TestBed.inject(ProjectsService);
    projectsService.setProjects([
      { id: 1, name: 'KeikakuFlow' },
      { id: 2, name: 'Studio Nube' },
    ]);

    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();

    let el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Inicio');

    projectsService.selectProject(1);
    fixture.detectChanges();

    el = fixture.nativeElement;
    expect(el.textContent).toContain('KeikakuFlow');
    expect(el.textContent).toContain('Ajustes del proyecto');
  });

  it('should reflect user initials and notification indicator from CurrentUserService', () => {
    const userService = TestBed.inject(CurrentUserService);
    userService.setUser({ id: 7, username: 'agustin', email: 'agustin@keikakuflow.dev' });
    userService.setUnreadNotifications(3);

    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('A');
    expect(el.textContent).toContain('agustin@keikakuflow.dev');
    expect(el.querySelector('.indicator-item')).toBeTruthy();
  });

  it('should show configurable shortcut badge when empty and single clear button when typing', () => {
    const shortcutsService = TestBed.inject(KeyboardShortcutsService);
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector('form[role="search"] input') as HTMLInputElement | null;
    expect(input).toBeTruthy();
    expect(input?.type).toBe('text');
    expect(el.querySelector('kbd')?.textContent?.trim()).toBe('Ctrl K');

    shortcutsService.setSearchShortcut({ key: 'f', alt: true });
    fixture.detectChanges();
    expect(el.querySelector('kbd')?.textContent?.trim()).toBe('Alt F');

    if (input) {
      input.value = 'sprint';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    }

    expect(el.querySelector('kbd')).toBeNull();
    expect(el.querySelectorAll('button[aria-label="Limpiar búsqueda"]').length).toBe(1);
  });

  it('should emit search and action outputs', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    const searched: string[] = [];
    let newProjectClicked = false;
    component.searchChange.subscribe((value) => searched.push(value));
    component.newProjectClick.subscribe(() => {
      newProjectClicked = true;
    });

    const input: HTMLInputElement | null = fixture.nativeElement.querySelector('form[role="search"] input');
    expect(input).toBeTruthy();
    if (input) {
      input.value = 'sprint';
      input.dispatchEvent(new Event('input'));
    }
    expect(searched).toEqual(['sprint']);

    const newProjectBtn: HTMLButtonElement | null = fixture.nativeElement.querySelector(
      'button[aria-label="Nuevo proyecto"]',
    );
    newProjectBtn?.click();
    expect(newProjectClicked).toBe(true);
  });
});
