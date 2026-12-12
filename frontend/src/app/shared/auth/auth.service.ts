import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, Injector, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { AppLanguage, LanguageService } from '../language/language.service';
import { AppShortcuts, KeyboardShortcutsService } from '../shortcuts/keyboard-shortcuts.service';
import { ThemePreference, ThemeService } from '../theme/theme.service';
import { CurrentUser, CurrentUserService } from '../user/current-user.service';

export const AUTH_API_URL = 'http://localhost:8081/api/auth';
const TOKEN_STORAGE_KEY = 'keikakuflow_auth_token';
export const PREFS_STORAGE_KEY = 'keikakuflow_account_prefs';

export interface AccountNotificationPrivacyPrefs {
  notifyMentions: boolean;
  notifyTasks: boolean;
  notifyDigest: boolean;
  showOnlineStatus: boolean;
  publicProfileInSpaces: boolean;
}

export interface UserSettingsDto extends AccountNotificationPrivacyPrefs {
  themePreference: ThemePreference;
  language: AppLanguage;
  shortcuts: AppShortcuts;
  updatedAt?: string | null;
}

export type UserSettingsUpdateDto = Partial<
  Pick<
    UserSettingsDto,
    | 'themePreference'
    | 'language'
    | 'shortcuts'
    | 'notifyMentions'
    | 'notifyTasks'
    | 'notifyDigest'
    | 'showOnlineStatus'
    | 'publicProfileInSpaces'
  >
>;

export interface UserPlanDto {
  planType: 'FREE' | 'PRO';
  planName: string;
  status: string;
  amount?: number | null;
  cardLast4?: string | null;
  nextBillingDate?: string | null;
  activeSubscriptionsCount: number;
}

export interface PerfilUpdateDto {
  username: string;
  email?: string;
  displayName?: string | null;
  bio?: string | null;
}

interface LoginResponse {
  mensaje: string;
  id: number;
  username: string;
  email: string;
  displayName?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  systemRole?: string | null;
  createdAt?: string | null;
  token: string;
}

interface RegisterResponse {
  mensaje: string;
  usuario: CurrentUser;
  token: string;
}

interface UpdateProfileResponse {
  mensaje: string;
  usuario: CurrentUser;
  token: string;
}

/** Servicio de autenticación JWT conectado al backend Spring Boot. */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly injector = inject(Injector);
  private readonly currentUserService = inject(CurrentUserService);
  private readonly themeService = inject(ThemeService);
  private readonly shortcutsService = inject(KeyboardShortcutsService);

  readonly token = signal<string | null>(this.loadSavedToken());
  readonly isAuthenticated = computed(
    () => Boolean(this.token()) && this.currentUserService.user() !== null,
  );

  private pendingSettingsSync: Promise<unknown> = Promise.resolve();
  private settingsMutationVersion = 0;

  async login(identificador: string, password: string): Promise<CurrentUser> {
    const response = await firstValueFrom(
      this.http.post<LoginResponse>(`${AUTH_API_URL}/login`, {
        identificador: identificador.trim(),
        password,
      }),
    );
    const user: CurrentUser = {
      id: response.id,
      username: response.username,
      email: response.email,
      displayName: response.displayName ?? null,
      bio: response.bio ?? null,
      avatarUrl: response.avatarUrl ?? null,
      systemRole: response.systemRole ?? null,
      createdAt: response.createdAt ?? null,
    };
    this.saveSession(response.token, user);
    await this.fetchSettings();
    return user;
  }

  async register(username: string, email: string, password: string): Promise<CurrentUser> {
    const response = await firstValueFrom(
      this.http.post<RegisterResponse>(`${AUTH_API_URL}/registro`, {
        username: username.trim(),
        email: email.trim(),
        password,
      }),
    );
    const user: CurrentUser = {
      id: response.usuario.id,
      username: response.usuario.username,
      email: response.usuario.email,
      displayName: response.usuario.displayName ?? null,
      bio: response.usuario.bio ?? null,
      avatarUrl: response.usuario.avatarUrl ?? null,
      systemRole: response.usuario.systemRole ?? null,
      createdAt: response.usuario.createdAt ?? null,
    };
    this.saveSession(response.token, user);
    await this.fetchSettings();
    return user;
  }

  async fetchProfile(): Promise<CurrentUser | null> {
    if (!this.token()) {
      return null;
    }
    try {
      const profile = await firstValueFrom(this.http.get<CurrentUser>(`${AUTH_API_URL}/perfil`));
      this.currentUserService.setUser(profile);
      return profile;
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        this.clearLocalSession();
      }
      return null;
    }
  }

  async updateProfile(payload: PerfilUpdateDto): Promise<CurrentUser> {
    const response = await firstValueFrom(
      this.http.put<UpdateProfileResponse>(`${AUTH_API_URL}/perfil`, payload),
    );
    this.saveSession(response.token, response.usuario);
    return response.usuario;
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await firstValueFrom(
      this.http.put(`${AUTH_API_URL}/password`, {
        currentPassword,
        newPassword,
      }),
    );
  }

  async fetchSettings(): Promise<UserSettingsDto | null> {
    if (!this.token()) {
      return null;
    }
    await this.pendingSettingsSync;
    if (!this.token()) {
      return null;
    }
    const versionAtFetch = this.settingsMutationVersion;
    try {
      const settings = await firstValueFrom(
        this.http.get<UserSettingsDto>(`${AUTH_API_URL}/settings`),
      );
      if (versionAtFetch === this.settingsMutationVersion) {
        this.applyRemoteSettings(settings);
      }
      return settings;
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        this.clearLocalSession();
      }
      return null;
    }
  }

  async updateSettings(patch: UserSettingsUpdateDto): Promise<UserSettingsDto> {
    const version = ++this.settingsMutationVersion;
    const run = this.pendingSettingsSync.then(async () => {
      const updated = await firstValueFrom(
        this.http.put<UserSettingsDto>(`${AUTH_API_URL}/settings`, patch),
      );
      if (version === this.settingsMutationVersion) {
        this.applyRemoteSettings(updated);
      }
      return updated;
    });
    this.pendingSettingsSync = run.catch(() => undefined);
    return run;
  }

  syncSettingsIfAuthenticated(patch: UserSettingsUpdateDto): void {
    if (!this.isAuthenticated()) {
      return;
    }
    void this.updateSettings(patch).catch(() => undefined);
  }

  async fetchPlan(): Promise<UserPlanDto | null> {
    if (!this.token()) {
      return null;
    }
    try {
      return await firstValueFrom(this.http.get<UserPlanDto>(`${AUTH_API_URL}/plan`));
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        this.clearLocalSession();
      }
      return null;
    }
  }

  async logout(): Promise<void> {
    const currentToken = this.token();
    if (currentToken) {
      try {
        await firstValueFrom(this.http.post(`${AUTH_API_URL}/borrarJWT`, {}));
      } catch {
        // Ignora errores si el token ya expiró o el servidor no responde al cerrar sesión.
      }
    }
    this.clearLocalSession();
  }

  extractErrorMessage(error: unknown): string | null {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as {
        code?: string;
        params?: Record<string, string | number | undefined>;
        message?: string;
        mensaje?: string;
        errors?: Array<{
          code?: string;
          params?: Record<string, string | number | undefined>;
          defaultMessage?: string;
        }>;
      } | null;

      const firstError = body?.errors?.[0];
      const translatedFirst = this.translateErrorCode(firstError?.code, firstError?.params);
      if (translatedFirst) {
        return translatedFirst;
      }

      const translatedTop = this.translateErrorCode(body?.code, body?.params);
      if (translatedTop) {
        return translatedTop;
      }

      return firstError?.defaultMessage || body?.message || body?.mensaje || null;
    }
    return null;
  }

  private translateErrorCode(
    code: string | undefined,
    params?: Record<string, string | number | undefined>,
  ): string | null {
    if (!code) {
      return null;
    }
    const translated = this.injector.get(TranslateService).instant(code, params);
    return typeof translated === 'string' && translated && translated !== code ? translated : null;
  }

  private applyRemoteSettings(settings: UserSettingsDto): void {
    if (
      settings.themePreference === 'light' ||
      settings.themePreference === 'dark' ||
      settings.themePreference === 'system'
    ) {
      this.themeService.setTheme(settings.themePreference);
    }
    if (settings.language === 'es' || settings.language === 'en' || settings.language === 'ja') {
      this.injector.get(LanguageService).setLanguage(settings.language);
    }
    if (settings.shortcuts) {
      this.shortcutsService.applyRemoteShortcuts(settings.shortcuts);
    }
    if (typeof localStorage !== 'undefined') {
      const prefs: AccountNotificationPrivacyPrefs = {
        notifyMentions: settings.notifyMentions,
        notifyTasks: settings.notifyTasks,
        notifyDigest: settings.notifyDigest,
        showOnlineStatus: settings.showOnlineStatus,
        publicProfileInSpaces: settings.publicProfileInSpaces,
      };
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    }
  }

  private saveSession(token: string, user: CurrentUser): void {
    this.token.set(token);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
    this.currentUserService.setUser(user);
  }

  private clearLocalSession(): void {
    this.token.set(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(PREFS_STORAGE_KEY);
    }
    this.shortcutsService.resetShortcuts();
    this.currentUserService.clearSession();
  }

  private loadSavedToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }
}
