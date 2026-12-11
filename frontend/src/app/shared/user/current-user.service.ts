import { Injectable, computed, signal } from '@angular/core';

export interface CurrentUser {
  id: number;
  username: string;
  email: string;
  displayName?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  systemRole?: string | null;
  createdAt?: string | null;
}

const PROFILE_STORAGE_KEY = 'keikakuflow_user_profile';

/** Estado del usuario autenticado y contadores globales de la barra superior. */
@Injectable({
  providedIn: 'root',
})
export class CurrentUserService {
  readonly user = signal<CurrentUser | null>(this.loadSavedProfile());
  readonly unreadNotifications = signal(0);

  readonly displayName = computed(() => {
    const current = this.user();
    return current?.displayName?.trim() || current?.username?.trim() || '';
  });

  readonly initials = computed(() => {
    const label = this.displayName();
    if (!label) {
      return 'K';
    }
    return label.charAt(0).toUpperCase();
  });

  setUser(user: CurrentUser | null): void {
    this.user.set(user);
    this.persistProfile(user);
  }

  updateProfile(
    patch: Partial<Pick<CurrentUser, 'displayName' | 'username' | 'email' | 'bio' | 'avatarUrl'>>,
  ): void {
    const current = this.user();
    const next: CurrentUser = {
      id: current?.id ?? 1,
      username: patch.username ?? current?.username ?? 'usuario',
      email: patch.email ?? current?.email ?? 'usuario@keikakuflow.dev',
      displayName: patch.displayName !== undefined ? patch.displayName : current?.displayName,
      bio: patch.bio !== undefined ? patch.bio : current?.bio,
      avatarUrl: patch.avatarUrl !== undefined ? patch.avatarUrl : current?.avatarUrl,
      systemRole: current?.systemRole ?? null,
      createdAt: current?.createdAt ?? null,
    };
    this.user.set(next);
    this.persistProfile(next);
  }

  setUnreadNotifications(count: number): void {
    this.unreadNotifications.set(Math.max(0, count));
  }

  clearSession(): void {
    this.user.set(null);
    this.unreadNotifications.set(0);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
    }
  }

  private persistProfile(user: CurrentUser | null): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    if (!user) {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
      return;
    }
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(user));
  }

  private loadSavedProfile(): CurrentUser | null {
    if (typeof window === 'undefined') {
      return null;
    }
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      const parsed = JSON.parse(raw) as Partial<CurrentUser>;
      if (parsed.username) {
        return {
          id: typeof parsed.id === 'number' ? parsed.id : 1,
          username: String(parsed.username),
          email: String(parsed.email ?? ''),
          displayName: parsed.displayName ?? null,
          bio: parsed.bio ?? null,
          avatarUrl: parsed.avatarUrl ?? null,
          systemRole: parsed.systemRole ?? null,
          createdAt: parsed.createdAt ?? null,
        };
      }
    } catch {
      // Ignora JSON inválido.
    }
    return null;
  }
}
