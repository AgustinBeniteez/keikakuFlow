import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../shared/auth/auth.service';
import { SpriteIconName, SvgIconComponent } from '../../shared/components/svg-icon/svg-icon.component';
import {
  ENTERPRISE_ATTACHMENT_MB,
  ENTERPRISE_MIN_SEATS,
  ENTERPRISE_STORAGE_GB,
  FREE_ATTACHMENT_MB,
  FREE_MEMBERS_LIMIT,
  FREE_PROJECTS_LIMIT,
  FREE_STORAGE_MB,
  PRO_ATTACHMENT_MB,
  PRO_INCLUDED_BOOSTS,
  PRO_STORAGE_GB,
} from '../../shared/plans/plan-limits';
import { LandingCtaFooterComponent } from '../landing/components/landing-cta-footer.component';
import { LandingNavbarComponent } from '../landing/components/landing-navbar.component';

type BillingCycle = 'monthly' | 'annual';
type PlanId = 'free' | 'pro' | 'enterprise';
type ComparisonCellValue =
  | { kind: 'bool'; included: boolean }
  | { kind: 'number'; value: number }
  | { kind: 'text'; key: string; params?: Record<string, number>; icon?: SpriteIconName };

interface PlanFeatureItem {
  labelKey: string;
  params?: Record<string, number>;
  icon?: SpriteIconName;
}

interface PlanDefinition {
  id: PlanId;
  eyebrowKey: string;
  nameKey: string;
  taglineKey: string;
  monthlyPriceEur: number;
  monthlyPeriodKey: string;
  annualPeriodKey: string;
  ctaKey: string;
  noteKey: string;
  noteParams?: Record<string, number>;
  highlighted: boolean;
  features: readonly PlanFeatureItem[];
}

interface ComparisonRow {
  labelKey: string;
  icon?: SpriteIconName;
  values: Record<PlanId, ComparisonCellValue>;
}

interface ComparisonGroup {
  titleKey: string;
  rows: readonly ComparisonRow[];
}

const ANNUAL_DISCOUNT_PERCENT = 20;
const MONTHS_PER_YEAR = 12;
const PRO_MONTHLY_PRICE_EUR = 8;
const ENTERPRISE_MONTHLY_PRICE_EUR = 15;

const SUBSCRIPTION_PLANS: readonly PlanDefinition[] = [
  {
    id: 'free',
    eyebrowKey: 'subscription.plans.free.eyebrow',
    nameKey: 'subscription.plans.free.name',
    taglineKey: 'subscription.plans.free.tagline',
    monthlyPriceEur: 0,
    monthlyPeriodKey: 'subscription.billing.perMonth',
    annualPeriodKey: 'subscription.billing.perYear',
    ctaKey: 'subscription.plans.free.cta',
    noteKey: 'subscription.plans.free.note',
    highlighted: false,
    features: [
      { labelKey: 'subscription.plans.free.features.projects', params: { count: FREE_PROJECTS_LIMIT } },
      { labelKey: 'subscription.plans.free.features.attachments', params: { maxMb: FREE_ATTACHMENT_MB } },
      { labelKey: 'subscription.plans.free.features.members', params: { count: FREE_MEMBERS_LIMIT } },
      { labelKey: 'subscription.plans.free.features.storage', params: { size: FREE_STORAGE_MB } },
    ],
  },
  {
    id: 'pro',
    eyebrowKey: 'subscription.plans.pro.eyebrow',
    nameKey: 'subscription.plans.pro.name',
    taglineKey: 'subscription.plans.pro.tagline',
    monthlyPriceEur: PRO_MONTHLY_PRICE_EUR,
    monthlyPeriodKey: 'subscription.billing.perMonth',
    annualPeriodKey: 'subscription.billing.perYear',
    ctaKey: 'subscription.plans.pro.cta',
    noteKey: 'subscription.plans.pro.note',
    highlighted: true,
    features: [
      { labelKey: 'subscription.plans.pro.features.unlimitedProjects' },
      { labelKey: 'subscription.plans.pro.features.attachments', params: { maxMb: PRO_ATTACHMENT_MB } },
      { labelKey: 'subscription.plans.pro.features.boost', params: { count: PRO_INCLUDED_BOOSTS }, icon: 'icon-boost' },
      { labelKey: 'subscription.plans.pro.features.boostedProject', params: { size: PRO_STORAGE_GB }, icon: 'icon-boost' },
    ],
  },
  {
    id: 'enterprise',
    eyebrowKey: 'subscription.plans.enterprise.eyebrow',
    nameKey: 'subscription.plans.enterprise.name',
    taglineKey: 'subscription.plans.enterprise.tagline',
    monthlyPriceEur: ENTERPRISE_MONTHLY_PRICE_EUR,
    monthlyPeriodKey: 'subscription.billing.perSeatMonth',
    annualPeriodKey: 'subscription.billing.perSeatYear',
    ctaKey: 'subscription.plans.enterprise.cta',
    noteKey: 'subscription.plans.enterprise.note',
    noteParams: { minSeats: ENTERPRISE_MIN_SEATS },
    highlighted: false,
    features: [
      { labelKey: 'subscription.plans.enterprise.features.includesPro' },
      { labelKey: 'subscription.plans.enterprise.features.spaces' },
      { labelKey: 'subscription.plans.enterprise.features.roles' },
      { labelKey: 'subscription.plans.enterprise.features.storage', params: { size: ENTERPRISE_STORAGE_GB } },
    ],
  },
];

const COMPARISON_GROUPS: readonly ComparisonGroup[] = [
  {
    titleKey: 'subscription.compare.groups.account',
    rows: [
      {
        labelKey: 'subscription.compare.rows.projects',
        values: {
          free: { kind: 'number', value: FREE_PROJECTS_LIMIT },
          pro: { kind: 'text', key: 'subscription.compare.unlimited' },
          enterprise: { kind: 'text', key: 'subscription.compare.unlimited' },
        },
      },
      {
        labelKey: 'subscription.compare.rows.attachments',
        values: {
          free: {
            kind: 'text',
            key: 'subscription.compare.storageMb',
            params: { size: FREE_ATTACHMENT_MB },
          },
          pro: {
            kind: 'text',
            key: 'subscription.compare.storageMb',
            params: { size: PRO_ATTACHMENT_MB },
          },
          enterprise: {
            kind: 'text',
            key: 'subscription.compare.storageMb',
            params: { size: ENTERPRISE_ATTACHMENT_MB },
          },
        },
      },
      {
        labelKey: 'subscription.compare.rows.boosts',
        icon: 'icon-boost',
        values: {
          free: { kind: 'bool', included: false },
          pro: {
            kind: 'text',
            key: 'subscription.compare.boostIncluded',
            params: { count: PRO_INCLUDED_BOOSTS },
            icon: 'icon-boost',
          },
          enterprise: { kind: 'text', key: 'subscription.compare.allCompanyProjects', icon: 'icon-boost' },
        },
      },
    ],
  },
  {
    titleKey: 'subscription.compare.groups.project',
    rows: [
      {
        labelKey: 'subscription.compare.rows.members',
        values: {
          free: {
            kind: 'text',
            key: 'subscription.compare.upToMembers',
            params: { count: FREE_MEMBERS_LIMIT },
          },
          pro: { kind: 'text', key: 'subscription.compare.unlimitedBoosted', icon: 'icon-boost' },
          enterprise: { kind: 'text', key: 'subscription.compare.unlimited' },
        },
      },
      {
        labelKey: 'subscription.compare.rows.storage',
        values: {
          free: {
            kind: 'text',
            key: 'subscription.compare.storageMb',
            params: { size: FREE_STORAGE_MB },
          },
          pro: {
            kind: 'text',
            key: 'subscription.compare.storageGb',
            params: { size: PRO_STORAGE_GB },
          },
          enterprise: {
            kind: 'text',
            key: 'subscription.compare.storageGb',
            params: { size: ENTERPRISE_STORAGE_GB },
          },
        },
      },
      {
        labelKey: 'subscription.compare.rows.boards',
        values: {
          free: { kind: 'bool', included: true },
          pro: { kind: 'bool', included: true },
          enterprise: { kind: 'bool', included: true },
        },
      },
      {
        labelKey: 'subscription.compare.rows.calendar',
        values: {
          free: { kind: 'bool', included: true },
          pro: { kind: 'bool', included: true },
          enterprise: { kind: 'bool', included: true },
        },
      },
      {
        labelKey: 'subscription.compare.rows.automations',
        values: {
          free: { kind: 'bool', included: false },
          pro: { kind: 'bool', included: true },
          enterprise: { kind: 'bool', included: true },
        },
      },
      {
        labelKey: 'subscription.compare.rows.multiTeam',
        values: {
          free: { kind: 'bool', included: false },
          pro: { kind: 'bool', included: false },
          enterprise: { kind: 'bool', included: true },
        },
      },
      {
        labelKey: 'subscription.compare.rows.roles',
        values: {
          free: { kind: 'bool', included: false },
          pro: { kind: 'bool', included: false },
          enterprise: { kind: 'bool', included: true },
        },
      },
      {
        labelKey: 'subscription.compare.rows.support',
        values: {
          free: { kind: 'bool', included: false },
          pro: { kind: 'bool', included: true },
          enterprise: { kind: 'bool', included: true },
        },
      },
    ],
  },
];

const FAQ_ITEMS = [
  {
    questionKey: 'subscription.faq.changePlanQ',
    answerKey: 'subscription.faq.changePlanA',
  },
  {
    questionKey: 'subscription.faq.projectsQ',
    answerKey: 'subscription.faq.projectsA',
  },
] as const;

/** Página pública de planes y suscripción enlazada desde la landing. */
@Component({
  selector: 'app-subscription-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    LandingNavbarComponent,
    LandingCtaFooterComponent,
    SvgIconComponent,
  ],
  templateUrl: './subscription-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubscriptionPageComponent implements OnInit {
  protected readonly authService = inject(AuthService);

  protected readonly billingCycle = signal<BillingCycle>('monthly');
  protected readonly activeUserPlan = signal<'FREE' | 'PRO' | null>(null);

  protected readonly plans = SUBSCRIPTION_PLANS;
  protected readonly comparisonGroups = COMPARISON_GROUPS;
  protected readonly faqItems = FAQ_ITEMS;
  protected readonly annualDiscountParams = { discount: ANNUAL_DISCOUNT_PERCENT };

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      void this.loadActivePlan();
    }
  }

  protected setBillingCycle(cycle: BillingCycle): void {
    this.billingCycle.set(cycle);
  }

  protected cycleButtonClasses(active: boolean): string {
    const STATE = active
      ? 'bg-surface-page dark:bg-ink-200 text-text-main shadow-2xs'
      : 'text-text-muted hover:text-text-main';
    return `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${STATE}`;
  }

  protected periodKeyFor(plan: PlanDefinition): string {
    return this.billingCycle() === 'annual' ? plan.annualPeriodKey : plan.monthlyPeriodKey;
  }

  protected formatPlanPrice(monthlyPriceEur: number): string {
    if (monthlyPriceEur <= 0) {
      return this.formatEuro(0);
    }
    const EFFECTIVE =
      this.billingCycle() === 'annual'
        ? monthlyPriceEur * MONTHS_PER_YEAR * (1 - ANNUAL_DISCOUNT_PERCENT / 100)
        : monthlyPriceEur;
    return this.formatEuro(EFFECTIVE);
  }

  protected formatEquivalentMonthly(monthlyPriceEur: number): string {
    const DISCOUNTED_MONTHLY = monthlyPriceEur * (1 - ANNUAL_DISCOUNT_PERCENT / 100);
    return this.formatEuro(DISCOUNTED_MONTHLY);
  }

  private formatEuro(amount: number): string {
    if (amount <= 0) {
      return '0 €';
    }
    const ROUNDED = Math.round(amount * 100) / 100;
    const FORMATTED = Number.isInteger(ROUNDED)
      ? String(ROUNDED)
      : ROUNDED.toFixed(2).replace('.', ',');
    return `${FORMATTED} €`;
  }

  protected isCurrentPlan(planId: PlanId): boolean {
    const ACTIVE = this.activeUserPlan();
    if (!ACTIVE) {
      return false;
    }
    if (planId === 'free') {
      return ACTIVE === 'FREE';
    }
    if (planId === 'pro') {
      return ACTIVE === 'PRO';
    }
    return false;
  }

  protected planActionRoute(): string {
    return this.authService.isAuthenticated() ? '/settings' : '/login';
  }

  protected planQueryParams(): Record<string, string> | null {
    return this.authService.isAuthenticated() ? null : { tab: 'register' };
  }

  private async loadActivePlan(): Promise<void> {
    const PLAN = await this.authService.fetchPlan();
    if (PLAN?.planType) {
      this.activeUserPlan.set(PLAN.planType);
    }
  }
}
