import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import {
  FieldFeedback,
  PASSWORD_MIN_LENGTH,
  PasswordInputComponent,
  evaluateConfirmPassword,
  evaluateNewPassword,
} from '../../shared/components/password-input/password-input.component';
import { SvgIconComponent } from '../../shared/components/svg-icon/svg-icon.component';
import {
  ValidatedInputComponent,
  evaluateEmail,
} from '../../shared/components/validated-input/validated-input.component';
import {
  AccountNotificationPrivacyPrefs,
  AuthService,
  PREFS_STORAGE_KEY,
  UserPlanDto,
  UserSettingsUpdateDto,
} from '../../shared/auth/auth.service';
import { AppLanguage, LanguageService } from '../../shared/language/language.service';
import {
  KeyboardShortcutsService,
  ShortcutAction,
} from '../../shared/shortcuts/keyboard-shortcuts.service';
import { ThemePreference, ThemeService } from '../../shared/theme/theme.service';
import {
  FREE_ATTACHMENT_MB,
  FREE_MEMBERS_LIMIT,
  FREE_PROJECTS_LIMIT,
  FREE_STORAGE_MB,
  PRO_ATTACHMENT_MB,
  PRO_INCLUDED_BOOSTS,
  PRO_STORAGE_GB,
} from '../../shared/plans/plan-limits';
import { CurrentUserService } from '../../shared/user/current-user.service';

export type SettingsNavId =
  | 'profile'
  | 'account'
  | 'appearance'
  | 'language'
  | 'shortcuts'
  | 'notifications'
  | 'privacy'
  | 'billing';

const DEFAULT_PREFS: AccountNotificationPrivacyPrefs = {
  notifyMentions: true,
  notifyTasks: true,
  notifyDigest: false,
  showOnlineStatus: true,
  publicProfileInSpaces: true,
};

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 50;
const BIO_MAX_LENGTH = 500;
const AVATAR_MAX_MB = 5;

/** Pantalla de ajustes de usuario conectada al backend Spring Boot. */
@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    PasswordInputComponent,
    ValidatedInputComponent,
    SvgIconComponent,
  ],
  templateUrl: './settings-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'onWindowKeydown($event)',
  },
})
export class SettingsPageComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly authService = inject(AuthService);
  protected readonly userService = inject(CurrentUserService);
  protected readonly themeService = inject(ThemeService);
  protected readonly languageService = inject(LanguageService);
  protected readonly shortcutsService = inject(KeyboardShortcutsService);

  protected readonly navItems: readonly { id: SettingsNavId; labelKey: string }[] = [
    { id: 'profile', labelKey: 'accountSettings.tabs.profile' },
    { id: 'account', labelKey: 'accountSettings.tabs.account' },
    { id: 'appearance', labelKey: 'accountSettings.tabs.appearance' },
    { id: 'language', labelKey: 'accountSettings.tabs.language' },
    { id: 'shortcuts', labelKey: 'accountSettings.tabs.shortcuts' },
    { id: 'notifications', labelKey: 'accountSettings.tabs.notifications' },
    { id: 'privacy', labelKey: 'accountSettings.tabs.privacy' },
    { id: 'billing', labelKey: 'accountSettings.tabs.billing' },
  ];

  protected readonly themeOptions: readonly { id: ThemePreference; labelKey: string }[] = [
    { id: 'light', labelKey: 'accountSettings.appearance.light' },
    { id: 'dark', labelKey: 'accountSettings.appearance.dark' },
    { id: 'system', labelKey: 'accountSettings.appearance.system' },
  ];

  protected readonly usernameParams = {
    min: USERNAME_MIN_LENGTH,
    max: USERNAME_MAX_LENGTH,
  };
  protected readonly bioMaxLength = BIO_MAX_LENGTH;
  protected readonly bioParams = { max: BIO_MAX_LENGTH };
  protected readonly passwordParams = { min: PASSWORD_MIN_LENGTH };
  protected readonly freeProjectsParams = { count: FREE_PROJECTS_LIMIT };
  protected readonly freeMembersParams = { count: FREE_MEMBERS_LIMIT };
  protected readonly freeStorageParams = { size: FREE_STORAGE_MB };
  protected readonly freeAttachmentParams = { maxMb: FREE_ATTACHMENT_MB };
  protected readonly proAttachmentParams = { maxMb: PRO_ATTACHMENT_MB };
  protected readonly proBoostParams = { count: PRO_INCLUDED_BOOSTS, size: PRO_STORAGE_GB };

  protected readonly activeNav = signal<SettingsNavId>('profile');
  protected readonly highlightedSection = signal<'appearance' | 'language' | 'shortcuts' | null>(null);

  protected readonly draftDisplayName = signal(this.readInitialDisplayName());
  protected readonly draftUsername = signal(this.readInitialUsername());
  protected readonly draftBio = signal(this.userService.user()?.bio ?? '');
  protected readonly draftEmail = signal(this.userService.user()?.email ?? '');

  protected readonly isSavingProfile = signal(false);
  protected readonly savedFeedback = signal(false);
  protected readonly profileErrorKey = signal<string | null>(null);
  protected readonly profileErrorText = signal<string | null>(null);

  protected readonly settingsErrorKey = signal<string | null>(null);
  protected readonly settingsErrorText = signal<string | null>(null);

  protected readonly touchedEmail = signal(false);
  protected readonly emailSubmitted = signal(false);
  protected readonly isSavingAccount = signal(false);
  protected readonly accountSavedFeedback = signal(false);
  protected readonly accountErrorKey = signal<string | null>(null);
  protected readonly accountErrorText = signal<string | null>(null);

  protected readonly emailFeedback = computed<FieldFeedback>(() =>
    evaluateEmail(this.draftEmail(), this.touchedEmail() || this.emailSubmitted(), null),
  );

  protected readonly canSaveEmail = computed(() => {
    if (this.isSavingAccount()) {
      return false;
    }
    const nextEmail = this.draftEmail().trim();
    const currentEmail = (this.userService.user()?.email ?? '').trim();
    if (!nextEmail || nextEmail === currentEmail) {
      return false;
    }
    return evaluateEmail(nextEmail, true, null).status === 'success';
  });

  protected readonly currentPassword = signal('');
  protected readonly newPassword = signal('');
  protected readonly confirmPassword = signal('');
  protected readonly touchedCurrentPassword = signal(false);
  protected readonly touchedNewPassword = signal(false);
  protected readonly touchedConfirmPassword = signal(false);
  protected readonly passwordSubmitted = signal(false);
  protected readonly isChangingPassword = signal(false);
  protected readonly passwordSavedFeedback = signal(false);
  protected readonly passwordErrorKey = signal<string | null>(null);
  protected readonly passwordErrorText = signal<string | null>(null);

  protected readonly currentPasswordFeedback = computed<FieldFeedback>(() => {
    const show = this.touchedCurrentPassword() || this.passwordSubmitted();
    if (show && !this.currentPassword()) {
      return { status: 'error', messageKey: 'auth.errors.passwordRequired' };
    }
    return { status: 'default', messageKey: null };
  });

  protected readonly newPasswordFeedback = computed<FieldFeedback>(() =>
    evaluateNewPassword(this.newPassword(), this.touchedNewPassword() || this.passwordSubmitted()),
  );

  protected readonly confirmPasswordFeedback = computed<FieldFeedback>(() =>
    evaluateConfirmPassword(
      this.confirmPassword(),
      this.newPassword(),
      this.touchedConfirmPassword() || this.passwordSubmitted(),
    ),
  );

  protected readonly canSubmitPassword = computed(
    () =>
      !this.isChangingPassword() &&
      Boolean(this.currentPassword()) &&
      this.newPassword().length >= PASSWORD_MIN_LENGTH &&
      this.confirmPassword() === this.newPassword(),
  );

  protected readonly editingShortcuts = signal(false);
  protected readonly recordingAction = signal<ShortcutAction | null>(null);
  protected readonly prefs = signal<AccountNotificationPrivacyPrefs>(this.loadPrefs());
  protected readonly planInfo = signal<UserPlanDto | null>(null);

  protected readonly isProfileView = computed(() => {
    const nav = this.activeNav();
    return nav === 'profile' || nav === 'appearance' || nav === 'language' || nav === 'shortcuts';
  });

  protected readonly activeDisplayName = computed(
    () => this.userService.displayName() || this.translate.instant('accountSettings.profile.defaultName'),
  );

  protected readonly activeSubtitle = computed(
    () => this.userService.user()?.email || this.translate.instant('accountSettings.personalAccount'),
  );

  protected readonly activeAvatar = computed(() => this.userService.user()?.avatarUrl ?? null);

  protected readonly avatarInitial = computed(() => this.userService.initials());

  protected readonly draftInitial = computed(() => {
    const source = this.draftDisplayName().trim() || this.draftUsername().trim();
    return source ? source.charAt(0).toUpperCase() : 'K';
  });

  protected readonly isBioTooLong = computed(() => this.draftBio().length > BIO_MAX_LENGTH);

  protected readonly bioCounterClasses = computed(() => {
    const length = this.draftBio().length;
    if (length > BIO_MAX_LENGTH) {
      return 'text-error font-semibold';
    }
    if (length >= Math.floor(BIO_MAX_LENGTH * 0.9)) {
      return 'text-warning font-medium';
    }
    return 'text-text-muted';
  });

  protected readonly bioTextareaClasses = computed(() => {
    const base =
      'textarea w-full rounded-2xl border bg-surface-card dark:bg-surface-deep px-4 py-3 text-xs sm:text-sm text-text-main placeholder:text-text-muted/70 focus:outline-none transition-colors';
    if (this.isBioTooLong()) {
      return `${base} border-error shadow-[inset_0_0_0_1px_var(--color-error)] focus:border-error`;
    }
    return `${base} border-border-subtle focus:border-secondary focus:ring-2 focus:ring-secondary/20`;
  });

  protected readonly hasProfileChanges = computed(() => {
    const initialDisplayName = this.readInitialDisplayName().trim();
    const initialUsername = this.readInitialUsername().trim();
    const initialBio = (this.userService.user()?.bio ?? '').trim();

    return (
      this.draftDisplayName().trim() !== initialDisplayName ||
      this.draftUsername().trim() !== initialUsername ||
      this.draftBio().trim() !== initialBio
    );
  });

  protected readonly showProfileActionBar = computed(
    () =>
      this.hasProfileChanges() ||
      this.isSavingProfile() ||
      Boolean(this.profileErrorText() || this.profileErrorKey()),
  );

  protected readonly accountRoleKey = computed(() =>
    this.userService.user()?.systemRole === 'ROLE_ADMIN'
      ? 'accountSettings.account.roleAdmin'
      : 'accountSettings.account.roleUser',
  );

  protected readonly formattedCreatedAt = computed(() => {
    const raw = this.userService.user()?.createdAt;
    if (!raw) {
      return '—';
    }
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) {
      return '—';
    }
    return date.toLocaleDateString(this.languageService.currentLang(), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  });

  protected readonly headerTitleKey = computed(() => {
    switch (this.activeNav()) {
      case 'account':
        return 'accountSettings.header.accountTitle';
      case 'notifications':
        return 'accountSettings.header.notificationsTitle';
      case 'privacy':
        return 'accountSettings.header.privacyTitle';
      case 'billing':
        return 'accountSettings.header.billingTitle';
      default:
        return 'accountSettings.header.profileTitle';
    }
  });

  protected readonly headerSubtitleKey = computed(() => {
    switch (this.activeNav()) {
      case 'account':
        return 'accountSettings.header.accountSubtitle';
      case 'notifications':
        return 'accountSettings.header.notificationsSubtitle';
      case 'privacy':
        return 'accountSettings.header.privacySubtitle';
      case 'billing':
        return 'accountSettings.header.billingSubtitle';
      default:
        return 'accountSettings.header.profileSubtitle';
    }
  });

  protected readonly shortcutItems = computed(() => [
    {
      action: 'search' as const,
      labelKey: 'accountSettings.shortcuts.items.search',
      combo: this.shortcutsService.formatBinding(this.shortcutsService.searchShortcut(), ' + '),
    },
    {
      action: 'newNote' as const,
      labelKey: 'accountSettings.shortcuts.items.newNote',
      combo: this.shortcutsService.formatBinding(this.shortcutsService.newNoteShortcut(), ' + '),
    },
    {
      action: 'newSprint' as const,
      labelKey: 'accountSettings.shortcuts.items.newSprint',
      combo: this.shortcutsService.formatBinding(this.shortcutsService.newSprintShortcut(), ' + '),
    },
  ]);

  ngOnInit(): void {
    void this.loadRemoteData();
  }

  protected selectNav(id: SettingsNavId): void {
    this.activeNav.set(id);
    if (id === 'appearance' || id === 'language' || id === 'shortcuts') {
      this.highlightedSection.set(id);
      queueMicrotask(() => {
        document.getElementById(`settings-${id}`)?.scrollIntoView?.({
          behavior: 'smooth',
          block: 'nearest',
        });
      });
    } else {
      this.highlightedSection.set(null);
    }
  }

  protected onMobileSectionChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as SettingsNavId;
    this.selectNav(value);
  }

  protected closeSettings(): void {
    void this.router.navigate(['/app']);
  }

  protected async logout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }

  protected setThemePreference(mode: ThemePreference): void {
    this.themeService.setTheme(mode);
    void this.persistSettings({ themePreference: mode });
  }

  protected onLanguageChange(event: Event): void {
    const lang = (event.target as HTMLSelectElement).value as AppLanguage;
    this.languageService.setLanguage(lang);
    void this.persistSettings({ language: lang });
  }

  protected onDisplayNameInput(event: Event): void {
    this.draftDisplayName.set((event.target as HTMLInputElement).value);
    this.clearProfileFeedback();
  }

  protected onUsernameInput(event: Event): void {
    this.draftUsername.set((event.target as HTMLInputElement).value);
    this.clearProfileFeedback();
  }

  protected onBioInput(event: Event): void {
    this.draftBio.set((event.target as HTMLTextAreaElement).value);
    this.clearProfileFeedback();
  }

  protected onEmailChange(value: string): void {
    this.draftEmail.set(value);
    this.touchedEmail.set(true);
    this.accountSavedFeedback.set(false);
    this.accountErrorKey.set(null);
    this.accountErrorText.set(null);
  }

  protected onEmailBlur(): void {
    this.touchedEmail.set(true);
  }

  protected onCurrentPasswordChange(value: string): void {
    this.currentPassword.set(value);
    this.touchedCurrentPassword.set(true);
    this.clearPasswordFeedback();
  }

  protected onNewPasswordChange(value: string): void {
    this.newPassword.set(value);
    this.touchedNewPassword.set(true);
    this.clearPasswordFeedback();
  }

  protected onConfirmPasswordChange(value: string): void {
    this.confirmPassword.set(value);
    this.touchedConfirmPassword.set(true);
    this.clearPasswordFeedback();
  }

  protected onPasswordFieldBlur(field: 'current' | 'new' | 'confirm'): void {
    if (field === 'current') this.touchedCurrentPassword.set(true);
    if (field === 'new') this.touchedNewPassword.set(true);
    if (field === 'confirm') this.touchedConfirmPassword.set(true);
  }

  protected async saveProfileChanges(): Promise<void> {
    if (this.isSavingProfile() || !this.hasProfileChanges() || this.isBioTooLong()) {
      return;
    }

    const username = this.draftUsername().trim();
    if (username.length < USERNAME_MIN_LENGTH || username.length > USERNAME_MAX_LENGTH) {
      this.profileErrorKey.set('accountSettings.profile.usernameInvalid');
      this.profileErrorText.set(null);
      this.savedFeedback.set(false);
      return;
    }

    const displayName = this.draftDisplayName().trim();
    const bio = this.draftBio().trim();

    this.isSavingProfile.set(true);
    this.clearProfileFeedback();

    try {
      const updated = await this.authService.updateProfile({
        username,
        email: this.userService.user()?.email ?? this.draftEmail(),
        displayName: displayName || null,
        bio: bio || null,
      });
      this.draftUsername.set(updated.username);
      this.draftDisplayName.set(updated.displayName ?? updated.username);
      this.draftBio.set(updated.bio ?? '');
      this.draftEmail.set(updated.email);
      this.savedFeedback.set(true);
    } catch (error) {
      const serverMsg = this.authService.extractErrorMessage(error);
      if (serverMsg) {
        this.profileErrorText.set(serverMsg);
      } else {
        this.profileErrorKey.set('accountSettings.footer.saveError');
      }
    } finally {
      this.isSavingProfile.set(false);
    }
  }

  protected cancelProfileChanges(): void {
    this.draftDisplayName.set(this.readInitialDisplayName());
    this.draftUsername.set(this.readInitialUsername());
    this.draftBio.set(this.userService.user()?.bio ?? '');
    this.clearProfileFeedback();
  }

  protected async saveEmail(): Promise<void> {
    if (this.isSavingAccount()) {
      return;
    }
    this.emailSubmitted.set(true);
    const current = this.userService.user();
    const nextEmail = this.draftEmail().trim();
    if (!current || !nextEmail || this.emailFeedback().status === 'error') {
      return;
    }
    if (nextEmail === current.email.trim()) {
      return;
    }

    this.isSavingAccount.set(true);
    this.accountSavedFeedback.set(false);
    this.accountErrorKey.set(null);
    this.accountErrorText.set(null);

    try {
      const updated = await this.authService.updateProfile({
        username: current.username,
        email: nextEmail,
        displayName: current.displayName ?? null,
        bio: current.bio ?? null,
      });
      this.draftEmail.set(updated.email);
      this.touchedEmail.set(false);
      this.emailSubmitted.set(false);
      this.accountSavedFeedback.set(true);
    } catch (error) {
      const serverMsg = this.authService.extractErrorMessage(error);
      if (serverMsg) {
        this.accountErrorText.set(serverMsg);
      } else {
        this.accountErrorKey.set('accountSettings.footer.saveError');
      }
    } finally {
      this.isSavingAccount.set(false);
    }
  }

  protected async changePassword(event: Event): Promise<void> {
    event.preventDefault();
    if (this.isChangingPassword()) {
      return;
    }

    const currentPass = this.currentPassword();
    const nextPass = this.newPassword();

    this.passwordSubmitted.set(true);
    this.clearPasswordFeedback();

    if (
      !currentPass ||
      this.newPasswordFeedback().status === 'error' ||
      this.confirmPasswordFeedback().status === 'error'
    ) {
      return;
    }

    this.isChangingPassword.set(true);
    try {
      await this.authService.changePassword(currentPass, nextPass);
      this.currentPassword.set('');
      this.newPassword.set('');
      this.confirmPassword.set('');
      this.touchedCurrentPassword.set(false);
      this.touchedNewPassword.set(false);
      this.touchedConfirmPassword.set(false);
      this.passwordSubmitted.set(false);
      this.passwordSavedFeedback.set(true);
    } catch (error) {
      const serverMsg = this.authService.extractErrorMessage(error);
      if (serverMsg) {
        this.passwordErrorText.set(serverMsg);
      } else {
        this.passwordErrorKey.set('accountSettings.account.passwordError');
      }
    } finally {
      this.isChangingPassword.set(false);
    }
  }

  protected toggleEditShortcuts(): void {
    this.editingShortcuts.update((editing) => !editing);
    if (!this.editingShortcuts()) {
      this.recordingAction.set(null);
    }
  }

  protected resetShortcuts(): void {
    this.shortcutsService.resetShortcuts();
    this.recordingAction.set(null);
    void this.persistSettings({ shortcuts: this.shortcutsService.shortcuts() });
  }

  protected startRecordingShortcut(action: ShortcutAction): void {
    if (!this.editingShortcuts()) {
      return;
    }
    this.recordingAction.set(action);
  }

  protected onWindowKeydown(event: KeyboardEvent): void {
    const action = this.recordingAction();
    if (!action) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();

    if (event.key === 'Escape') {
      this.recordingAction.set(null);
      return;
    }

    const ignoredKeys = new Set(['Control', 'Shift', 'Alt', 'Meta']);
    if (ignoredKeys.has(event.key)) {
      return;
    }

    this.shortcutsService.setShortcut(action, {
      key: event.key,
      ctrl: event.ctrlKey,
      alt: event.altKey,
      shift: event.shiftKey,
      meta: event.metaKey,
    });
    this.recordingAction.set(null);
    void this.persistSettings({ shortcuts: this.shortcutsService.shortcuts() });
  }

  protected async togglePref(key: keyof AccountNotificationPrivacyPrefs): Promise<void> {
    const previous = this.prefs();
    const next = { ...previous, [key]: !previous[key] };
    this.prefs.set(next);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
    }

    const ok = await this.persistSettings({ [key]: next[key] });
    if (!ok) {
      this.prefs.set(previous);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(previous));
      }
    }
  }

  protected navItemClasses(id: SettingsNavId): string {
    const active = this.activeNav() === id;
    const base =
      'flex items-center gap-2.5 w-full rounded-xl px-3 py-2 text-xs transition-colors cursor-pointer text-left';
    if (active) {
      return `${base} bg-surface-card border border-border-subtle/80 text-text-main font-semibold shadow-2xs`;
    }
    return `${base} border border-transparent text-text-muted hover:text-text-main hover:bg-surface-card/60 font-medium`;
  }

  protected themeCardClasses(mode: ThemePreference, active: boolean): string {
    const base =
      'relative overflow-hidden flex flex-col items-start justify-end rounded-xl border p-3 h-20 transition-all cursor-pointer text-left';
    const ring = active
      ? 'border-secondary ring-2 ring-secondary/25'
      : 'border-border-subtle hover:border-border-accent';

    if (mode === 'light') {
      return `${base} ${ring} bg-white text-[#17131f]`;
    }
    if (mode === 'dark') {
      return `${base} ${ring} bg-[#17131f] text-[#e8e7e9]`;
    }
    return `${base} ${ring} bg-white text-[#17131f]`;
  }

  protected shortcutTileClasses(action: ShortcutAction): string {
    if (!this.editingShortcuts()) {
      return 'border-border-subtle/80 bg-lilac-50/50 dark:bg-surface-elevated/60 cursor-default';
    }
    if (this.recordingAction() === action) {
      return 'border-secondary ring-2 ring-secondary/25 bg-brand-50/70 dark:bg-surface-elevated cursor-pointer';
    }
    return 'border-border-subtle hover:border-secondary bg-lilac-50/50 dark:bg-surface-elevated/60 cursor-pointer';
  }

  private async loadRemoteData(): Promise<void> {
    const [profile, settings, plan] = await Promise.all([
      this.authService.fetchProfile(),
      this.authService.fetchSettings(),
      this.authService.fetchPlan(),
    ]);

    if (profile) {
      this.draftDisplayName.set(profile.displayName ?? profile.username);
      this.draftUsername.set(profile.username);
      this.draftBio.set(profile.bio ?? '');
      this.draftEmail.set(profile.email);
    }

    if (settings) {
      this.prefs.set({
        notifyMentions: settings.notifyMentions,
        notifyTasks: settings.notifyTasks,
        notifyDigest: settings.notifyDigest,
        showOnlineStatus: settings.showOnlineStatus,
        publicProfileInSpaces: settings.publicProfileInSpaces,
      });
    }

    if (plan) {
      this.planInfo.set(plan);
    }
  }

  private async persistSettings(patch: UserSettingsUpdateDto): Promise<boolean> {
    this.settingsErrorKey.set(null);
    this.settingsErrorText.set(null);
    try {
      const updated = await this.authService.updateSettings(patch);
      this.prefs.set({
        notifyMentions: updated.notifyMentions,
        notifyTasks: updated.notifyTasks,
        notifyDigest: updated.notifyDigest,
        showOnlineStatus: updated.showOnlineStatus,
        publicProfileInSpaces: updated.publicProfileInSpaces,
      });
      return true;
    } catch (error) {
      const serverMsg = this.authService.extractErrorMessage(error);
      if (serverMsg) {
        this.settingsErrorText.set(serverMsg);
      } else {
        this.settingsErrorKey.set('accountSettings.settingsSyncError');
      }
      return false;
    }
  }

  private clearProfileFeedback(): void {
    this.savedFeedback.set(false);
    this.profileErrorKey.set(null);
    this.profileErrorText.set(null);
  }

  private clearPasswordFeedback(): void {
    this.passwordSavedFeedback.set(false);
    this.passwordErrorKey.set(null);
    this.passwordErrorText.set(null);
  }

  private readInitialDisplayName(): string {
    return this.userService.user()?.displayName ?? this.userService.user()?.username ?? '';
  }

  private readInitialUsername(): string {
    return this.userService.user()?.username ?? '';
  }

  private loadPrefs(): AccountNotificationPrivacyPrefs {
    if (typeof window === 'undefined') {
      return DEFAULT_PREFS;
    }
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PREFS;
    }
    try {
      return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<AccountNotificationPrivacyPrefs>) };
    } catch {
      return DEFAULT_PREFS;
    }
  }
}
