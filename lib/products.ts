import path from 'path';
import { randomUUID } from 'crypto';
import { prisma } from '@/lib/prisma';
import { deleteStoredFile, saveUploadedFile } from '@/lib/server-media';
import { normalizeFeatures, type ProductRow } from '@/lib/products-shared';

type DbProduct = Awaited<ReturnType<typeof prisma.products.findFirstOrThrow>>;

export function serializeProduct(p: DbProduct): ProductRow {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    tagline: p.tagline,
    description: p.description,
    features: normalizeFeatures(p.features),
    imageUrls: p.imageUrls,
    builtFor: p.builtFor,
    icon: p.icon,
    published: p.published,
    order: p.order,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export async function getProducts(opts: { publishedOnly?: boolean } = {}): Promise<ProductRow[]> {
  const rows = await prisma.products.findMany({
    where: opts.publishedOnly ? { published: true } : undefined,
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
  });
  return rows.map(serializeProduct);
}

/** Featured products for the homepage (up to `limit` published items). */
export async function getProductsForHome(limit = 6): Promise<ProductRow[]> {
  try {
    const rows = await prisma.products.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      take: Math.max(1, limit),
    });
    return rows.map(serializeProduct);
  } catch (err) {
    console.error('[products] getProductsForHome failed', err);
    return [];
  }
}

export async function getProductById(
  id: string,
  opts: { publishedOnly?: boolean } = {},
): Promise<ProductRow | null> {
  const row = await prisma.products.findFirst({
    where: {
      id,
      ...(opts.publishedOnly ? { published: true } : {}),
    },
  });
  return row ? serializeProduct(row) : null;
}

export function canManageProducts(role: string | undefined) {
  return role === 'ADMIN' || role === 'MANAGER' || role === 'STAFF';
}

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** Save product images and return their public URLs. Deletes anything already saved if one file fails. */
export async function storeProductImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];
  try {
    for (const file of files) {
      if (!file.size) continue;
      if (!file.type.startsWith('image/')) throw new Error('Product images must be image files.');
      if (file.size > MAX_IMAGE_BYTES) throw new Error('Each product image must be 8 MB or smaller.');
      const ext = path.extname(file.name).toLowerCase() || '.jpg';
      const saved = await saveUploadedFile(file, 'products', `${randomUUID()}${ext}`);
      urls.push(saved.url);
    }
    return urls;
  } catch (e) {
    await Promise.all(urls.map((url) => deleteStoredFile(url)));
    throw e;
  }
}

export async function deleteProductImages(urls: string[]) {
  await Promise.all(urls.map((url) => deleteStoredFile(url)));
}
