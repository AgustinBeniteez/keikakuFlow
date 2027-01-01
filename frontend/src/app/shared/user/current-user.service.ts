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
    const CURRENT = this.user();
    return CURRENT?.displayName?.trim() || CURRENT?.username?.trim() || '';
  });

  readonly initials = computed(() => {
    const LABEL = this.displayName();
    if (!LABEL) {
      return 'K';
    }
    return LABEL.charAt(0).toUpperCase();
  });

  setUser(user: CurrentUser | null): void {
    this.user.set(user);
    this.persistProfile(user);
  }

  updateProfile(
    patch: Partial<Pick<CurrentUser, 'displayName' | 'username' | 'email' | 'bio' | 'avatarUrl'>>,
  ): void {
    const CURRENT = this.user();
    const NEXT: CurrentUser = {
      id: CURRENT?.id ?? 1,
      username: patch.username ?? CURRENT?.username ?? 'usuario',
      email: patch.email ?? CURRENT?.email ?? 'usuario@keikakuflow.dev',
      displayName: patch.displayName !== undefined ? patch.displayName : CURRENT?.displayName,
      bio: patch.bio !== undefined ? patch.bio : CURRENT?.bio,
      avatarUrl: patch.avatarUrl !== undefined ? patch.avatarUrl : CURRENT?.avatarUrl,
      systemRole: CURRENT?.systemRole ?? null,
      createdAt: CURRENT?.createdAt ?? null,
    };
    this.user.set(NEXT);
    this.persistProfile(NEXT);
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
    const RAW = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!RAW) {
      return null;
    }
    try {
      const PARSED = JSON.parse(RAW) as Partial<CurrentUser>;
      if (PARSED.username) {
        return {
          id: typeof PARSED.id === 'number' ? PARSED.id : 1,
          username: String(PARSED.username),
          email: String(PARSED.email ?? ''),
          displayName: PARSED.displayName ?? null,
          bio: PARSED.bio ?? null,
          avatarUrl: PARSED.avatarUrl ?? null,
          systemRole: PARSED.systemRole ?? null,
          createdAt: PARSED.createdAt ?? null,
        };
      }
    } catch {
      // Ignora JSON inválido.
    }
    return null;
  }
}
