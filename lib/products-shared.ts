import type { IconType } from 'react-icons';
import { BsBox, BsCpu, BsGear, BsRobot, BsYelp } from 'react-icons/bs';
import { GiNotebook } from 'react-icons/gi';
import { GrDatabase } from 'react-icons/gr';
import { MdOutlineLaptopMac } from 'react-icons/md';

export type ProductFeature = { title: string; description: string };

export type ProductRow = {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  features: ProductFeature[];
  imageUrls: string[];
  builtFor: string[];
  icon: string;
  published: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export const MAX_PRODUCT_IMAGES = 8;
export const MAX_PRODUCT_FEATURES = 12;
export const MAX_BUILT_FOR_TAGS = 20;

export const PRODUCT_ICONS: Record<string, { label: string; icon: IconType }> = {
  robot: { label: 'Robot', icon: BsRobot },
  laptop: { label: 'Laptop', icon: MdOutlineLaptopMac },
  equipment: { label: 'Equipment', icon: BsYelp },
  book: { label: 'Book', icon: GiNotebook },
  database: { label: 'Database', icon: GrDatabase },
  chip: { label: 'Chip', icon: BsCpu },
  gear: { label: 'Gear', icon: BsGear },
  box: { label: 'Box', icon: BsBox },
};

export function productIcon(key: string): IconType {
  return (PRODUCT_ICONS[key] ?? PRODUCT_ICONS.box).icon;
}

export function normalizeFeatures(value: unknown): ProductFeature[] {
  if (!Array.isArray(value)) return [];
  const out: ProductFeature[] = [];
  for (const item of value) {
    if (out.length >= MAX_PRODUCT_FEATURES) break;
    if (typeof item === 'string') {
      const title = item.trim();
      if (title) out.push({ title: title.slice(0, 80), description: '' });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const title = String((item as { title?: unknown }).title ?? '').trim();
    const description = String((item as { description?: unknown }).description ?? '').trim();
    if (!title && !description) continue;
    if (!title) continue;
    out.push({ title: title.slice(0, 80), description: description.slice(0, 400) });
  }
  return out;
}

export function normalizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const tag = item.trim().slice(0, 40);
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    out.push(tag);
    if (out.length >= MAX_BUILT_FOR_TAGS) break;
  }
  return out;
}

export type ProductFields = {
  name: string;
  category: string;
  tagline: string;
  description: string;
  features: ProductFeature[];
  builtFor: string[];
  published: boolean;
  order: number;
};

/** Validate the text fields posted with the product form. Images are handled separately. */
export function parseProductFields(input: {
  name?: string;
  category?: string;
  tagline?: string;
  description?: string;
  features?: string;
  builtFor?: string;
  order?: string;
  published?: string;
}): { ok: true; data: ProductFields } | { ok: false; message: string } {
  const name = (input.name ?? '').trim();
  if (!name) return { ok: false, message: 'Product name is required.' };
  if (name.length > 80) return { ok: false, message: 'Product name must be 80 characters or fewer.' };

  let features: ProductFeature[] = [];
  if (input.features && input.features.trim()) {
    try {
      features = normalizeFeatures(JSON.parse(input.features));
    } catch {
      return { ok: false, message: 'Product features could not be read. Add them again and retry.' };
    }
  }

  let builtFor: string[] = [];
  if (input.builtFor && input.builtFor.trim()) {
    try {
      builtFor = normalizeTags(JSON.parse(input.builtFor));
    } catch {
      return { ok: false, message: 'Built for tags could not be read. Add them again and retry.' };
    }
  }

  const orderRaw = (input.order ?? '').trim();
  const order = orderRaw === '' ? 0 : Number(orderRaw);
  if (!Number.isInteger(order) || order < 0) {
    return { ok: false, message: 'Display order must be a non-negative whole number.' };
  }

  return {
    ok: true,
    data: {
      name,
      category: (input.category ?? '').trim().slice(0, 60),
      tagline: (input.tagline ?? '').trim().slice(0, 160),
      description: (input.description ?? '').trim().slice(0, 2000),
      features,
      builtFor,
      published: input.published === 'true',
      order,
    },
  };
}
