import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CurrentUser, CurrentUserService } from '../user/current-user.service';

export const AUTH_API_URL = 'http://localhost:8081/api/auth';
const TOKEN_STORAGE_KEY = 'keikakuflow_auth_token';

interface LoginResponse {
  mensaje: string;
  id: number;
  username: string;
  email: string;
  avatarUrl?: string | null;
  systemRole?: string | null;
  token: string;
}

interface RegisterResponse {
  mensaje: string;
  usuario: {
    id: number;
    username: string;
    email: string;
    avatarUrl?: string | null;
    systemRole?: string | null;
  };
  token: string;
}

/** Servicio de autenticación JWT conectado al backend Spring Boot. */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly currentUserService = inject(CurrentUserService);

  readonly token = signal<string | null>(this.loadSavedToken());
  readonly isAuthenticated = computed(
    () => Boolean(this.token()) && this.currentUserService.user() !== null,
  );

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
      avatarUrl: response.avatarUrl ?? null,
      systemRole: response.systemRole ?? null,
    };
    this.saveSession(response.token, user);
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
      avatarUrl: response.usuario.avatarUrl ?? null,
      systemRole: response.usuario.systemRole ?? null,
    };
    this.saveSession(response.token, user);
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
      const body = error.error as { message?: string; mensaje?: string } | null;
      return body?.message || body?.mensaje || null;
    }
    return null;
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
    }
    this.currentUserService.clearSession();
  }

  private loadSavedToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }
}
