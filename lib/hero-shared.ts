export type HeroAlign = 'LEFT' | 'CENTER' | 'RIGHT';

export type HeroSlideContent = {
  category: string;
  headline: string;
  body: string;
  buttonLabel: string;
  buttonHref: string;
  buttonEnabled: boolean;
  secondaryLabel: string;
  secondaryHref: string;
  secondaryEnabled: boolean;
  align: HeroAlign;
};

export type HeroSlide = HeroSlideContent & {
  id: string;
  url: string;
  size: number | null;
  order: number;
  createdAt: string;
};

/** @deprecated Use HeroSlide / HeroSlideContent — kept for older imports */
export type HeroContentRow = HeroSlideContent & { id: string; updatedAt: string };

export const HERO_ALIGN_OPTIONS: { value: HeroAlign; label: string }[] = [
  { value: 'LEFT', label: 'Left' },
  { value: 'CENTER', label: 'Center' },
  { value: 'RIGHT', label: 'Right' },
];

export const DEFAULT_HERO_CONTENT: HeroSlideContent = {
  category: '',
  headline: 'Welcome to Expert Media Solutions',
  body: 'Your trusted IT solutions partner. We help you transform operations with automation, analytics, enablement, and education tailored to your goals.',
  buttonLabel: 'Find Your Solution',
  buttonHref: '#services',
  buttonEnabled: true,
  secondaryLabel: '',
  secondaryHref: '',
  secondaryEnabled: false,
  align: 'CENTER',
};

export function canManageHero(role: string | undefined) {
  return role === 'ADMIN' || role === 'MANAGER' || role === 'STAFF';
}

export function parseHeroAlign(value: unknown, fallback: HeroAlign = 'CENTER'): HeroAlign {
  if (value === 'LEFT' || value === 'CENTER' || value === 'RIGHT') return value;
  if (typeof value === 'string') {
    const v = value.trim().toUpperCase();
    if (v === 'LEFT' || v === 'CENTER' || v === 'RIGHT') return v;
  }
  return fallback;
}

export function heroAlignTextClass(align: HeroAlign) {
  if (align === 'LEFT') return 'text-left';
  if (align === 'RIGHT') return 'text-right';
  return 'text-center';
}

export function heroAlignBoxClass(align: HeroAlign) {
  if (align === 'LEFT') return 'mr-auto ml-0';
  if (align === 'RIGHT') return 'ml-auto mr-0';
  return 'mx-auto';
}

export function heroAlignFlexClass(align: HeroAlign) {
  if (align === 'LEFT') return 'justify-start';
  if (align === 'RIGHT') return 'justify-end';
  return 'justify-center';
}

export function parseHeroSlideContentInput(
  body: unknown,
  fallback: HeroSlideContent = DEFAULT_HERO_CONTENT,
): { ok: true; data: HeroSlideContent } | { ok: false; message: string } {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const str = (key: string, fb: string, max: number) => {
    const v = typeof b[key] === 'string' ? (b[key] as string).trim() : fb;
    return v.slice(0, max);
  };

  const headline = str('headline', fallback.headline, 120);
  if (!headline) return { ok: false, message: 'Headline is required.' };

  const buttonHref = str('buttonHref', fallback.buttonHref, 300);
  const secondaryHref = str('secondaryHref', fallback.secondaryHref, 300);

  return {
    ok: true,
    data: {
      category: str('category', fallback.category, 60),
      headline,
      body: str('body', fallback.body, 500),
      buttonLabel: str('buttonLabel', fallback.buttonLabel, 40),
      buttonHref: buttonHref || '#services',
      buttonEnabled: typeof b.buttonEnabled === 'boolean' ? b.buttonEnabled : fallback.buttonEnabled,
      secondaryLabel: str('secondaryLabel', fallback.secondaryLabel, 40),
      secondaryHref,
      secondaryEnabled:
        typeof b.secondaryEnabled === 'boolean' ? b.secondaryEnabled : fallback.secondaryEnabled,
      align: parseHeroAlign(b.align, fallback.align),
    },
  };
}

/** @deprecated Prefer parseHeroSlideContentInput */
export const parseHeroContentInput = parseHeroSlideContentInput;
