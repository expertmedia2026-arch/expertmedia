import { prisma } from '@/lib/prisma';
import { DEFAULT_HERO_CONTENT, type HeroSlide, type HeroSlideContent } from '@/lib/hero-shared';

export {
  DEFAULT_HERO_CONTENT,
  HERO_ALIGN_OPTIONS,
  canManageHero,
  parseHeroSlideContentInput,
  parseHeroContentInput,
  type HeroAlign,
  type HeroSlide,
  type HeroSlideContent,
  type HeroContentRow,
} from '@/lib/hero-shared';

const FALLBACK_URLS = [
  '/images/gallery/stc1.jpg',
  '/images/gallery/stc2.jpg',
  '/images/gallery/stc3.jpg',
];

const SLIDE_SELECT = {
  id: true,
  url: true,
  size: true,
  order: true,
  createdAt: true,
  category: true,
  headline: true,
  body: true,
  buttonLabel: true,
  buttonHref: true,
  buttonEnabled: true,
  secondaryLabel: true,
  secondaryHref: true,
  secondaryEnabled: true,
  align: true,
} as const;

function isEphemeralHost() {
  return !!(process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function isUsableHeroUrl(url: string, ephemeralHost: boolean) {
  if (!url) return false;
  if (url.startsWith('https://') || url.startsWith('http://')) return true;
  if (ephemeralHost && url.startsWith('/hero/')) return false;
  return url.startsWith('/');
}

export function serializeHeroSlide(row: {
  id: string;
  url: string;
  size: number | null;
  order: number;
  createdAt: Date;
  category: string;
  headline: string;
  body: string;
  buttonLabel: string;
  buttonHref: string;
  buttonEnabled: boolean;
  secondaryLabel: string;
  secondaryHref: string;
  secondaryEnabled: boolean;
  align: HeroSlideContent['align'];
}): HeroSlide {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listHeroSlides(): Promise<HeroSlide[]> {
  const rows = await prisma.heroImage.findMany({
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    select: SLIDE_SELECT,
  });
  return rows.map(serializeHeroSlide);
}

function pickContent(s: HeroSlideContent): HeroSlideContent {
  return {
    category: s.category,
    headline: s.headline,
    body: s.body,
    buttonLabel: s.buttonLabel,
    buttonHref: s.buttonHref,
    buttonEnabled: s.buttonEnabled,
    secondaryLabel: s.secondaryLabel,
    secondaryHref: s.secondaryHref,
    secondaryEnabled: s.secondaryEnabled,
    align: s.align,
  };
}

/** Homepage slides with content; falls back to gallery images + default copy. */
export async function getHeroSlidesForHome(): Promise<Array<HeroSlideContent & { url: string }>> {
  const ephemeralHost = isEphemeralHost();
  try {
    const slides = await listHeroSlides();
    if (ephemeralHost && slides.some((r) => r.url.startsWith('/hero/'))) {
      console.warn(
        '[hero] Database has /hero/… URLs; disk files are not on this host. Configure Cloudflare R2, redeploy, and re-upload in Admin → Manage Hero.',
      );
    }
    const usable = slides.filter((s) => isUsableHeroUrl(s.url, ephemeralHost));
    if (usable.length > 0) {
      return usable.map((s) => ({ url: s.url, ...pickContent(s) }));
    }
  } catch {
    /* use fallback */
  }

  return FALLBACK_URLS.map((url) => ({ url, ...DEFAULT_HERO_CONTENT }));
}

/** @deprecated Use getHeroSlidesForHome */
export async function getHeroContentForHome(): Promise<HeroSlideContent> {
  const slides = await getHeroSlidesForHome();
  const first = slides[0];
  if (!first) return { ...DEFAULT_HERO_CONTENT };
  const { url: _u, ...rest } = first;
  return rest;
}
