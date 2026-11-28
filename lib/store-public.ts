import { prisma } from '@/lib/prisma';
import type { PublicStoreItem } from '@/lib/store-shared';

export type { PublicStoreItem };

function isEphemeralHost(): boolean {
  return !!(process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function isUsableStoreImageUrl(url: string, ephemeralHost: boolean): boolean {
  if (!url) return false;
  if (url.startsWith('https://') || url.startsWith('http://')) return true;
  // Legacy uploads used /product/; new uploads use /store/
  if (ephemeralHost && (url.startsWith('/product/') || url.startsWith('/store/'))) return false;
  return url.startsWith('/');
}

type StoreRow = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  subImageUrl1: string | null;
  subImageUrl2: string | null;
  subImageUrl3: string | null;
  price: number;
  featured: boolean;
  order: number;
};

function rowToPublicStoreItem(r: StoreRow, ephemeralHost: boolean): PublicStoreItem | null {
  if (!isUsableStoreImageUrl(r.imageUrl, ephemeralHost)) return null;
  const subImageUrls = [r.subImageUrl1, r.subImageUrl2, r.subImageUrl3].filter(
    (u): u is string => !!u && isUsableStoreImageUrl(u, ephemeralHost),
  );
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    imageUrl: r.imageUrl,
    subImageUrls,
    priceKobo: r.price,
    featured: r.featured,
    order: r.order,
  };
}

const storeSelect = {
  id: true,
  name: true,
  description: true,
  imageUrl: true,
  subImageUrl1: true,
  subImageUrl2: true,
  subImageUrl3: true,
  price: true,
  featured: true,
  order: true,
} as const;

const HOME_STORE_LIMIT = 6;

/**
 * Store items for the homepage section — from Neon `Product` (Store model).
 * Prefer featured, then fill remaining slots by display order.
 */
export async function getStoreItemsForHome(limit = HOME_STORE_LIMIT): Promise<PublicStoreItem[]> {
  const ephemeralHost = isEphemeralHost();
  try {
    const rows = await prisma.store.findMany({
      orderBy: [{ featured: 'desc' }, { order: 'asc' }, { createdAt: 'asc' }],
      take: Math.max(1, limit),
      select: storeSelect,
    });
    return rows
      .map((r) => rowToPublicStoreItem(r, ephemeralHost))
      .filter((p): p is PublicStoreItem => p !== null);
  } catch (err) {
    console.error('[store] getStoreItemsForHome failed', err);
    return [];
  }
}

/** @deprecated Prefer getStoreItemsForHome */
export async function getFeaturedStoreItemsForHome(): Promise<PublicStoreItem[]> {
  return getStoreItemsForHome();
}

/** Store items for the public catalog, ordered featured first, then display order. */
export async function getStoreItemsForPublicPage(): Promise<PublicStoreItem[]> {
  const ephemeralHost = isEphemeralHost();
  try {
    const rows = await prisma.store.findMany({
      orderBy: [{ featured: 'desc' }, { order: 'asc' }, { createdAt: 'asc' }],
      select: storeSelect,
    });

    return rows
      .map((r) => rowToPublicStoreItem(r, ephemeralHost))
      .filter((p): p is PublicStoreItem => p !== null);
  } catch {
    return [];
  }
}

/** Single store item for public detail; null if missing or not displayable (e.g. image rules). */
export async function getStoreItemByIdForPublic(id: string): Promise<PublicStoreItem | null> {
  const ephemeralHost = isEphemeralHost();
  try {
    const r = await prisma.store.findUnique({
      where: { id },
      select: storeSelect,
    });
    if (!r) return null;
    return rowToPublicStoreItem(r, ephemeralHost);
  } catch {
    return null;
  }
}
