import { getHeroSlidesForHome } from '@/lib/hero';

/** @deprecated Prefer getHeroSlidesForHome for content + images */
export async function getHeroImageUrlsForHome(): Promise<string[]> {
  const slides = await getHeroSlidesForHome();
  return slides.map((s) => s.url);
}
