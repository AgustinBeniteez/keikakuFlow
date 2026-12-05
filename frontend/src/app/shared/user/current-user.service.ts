import { Injectable, computed, signal } from '@angular/core';

export interface CurrentUser {
  id: number;
  username: string;
  email: string;
  avatarUrl?: string | null;
}

/** Estado del usuario autenticado y contadores globales de la barra superior. */
@Injectable({
  providedIn: 'root',
})
export class CurrentUserService {
  readonly user = signal<CurrentUser | null>(null);
  readonly unreadNotifications = signal(0);

  readonly initials = computed(() => {
    const username = this.user()?.username?.trim();
    if (!username) {
      return 'K';
    }
    return username.charAt(0).toUpperCase();
  });

  setUser(user: CurrentUser | null): void {
    this.user.set(user);
  }

  setUnreadNotifications(count: number): void {
    this.unreadNotifications.set(Math.max(0, count));
  }

  clearSession(): void {
    this.user.set(null);
    this.unreadNotifications.set(0);
  }
}
