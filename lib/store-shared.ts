/** Serializable store item shape for public UI (safe for Client Components). */

export type PublicStoreItem = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  subImageUrls: string[];
  priceKobo: number;
  featured: boolean;
  order: number;
};

export function formatPriceNgn(kobo: number): string {
  const naira = kobo / 100;
  try {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(naira);
  } catch {
    return `₦${naira.toFixed(2)}`;
  }
}

/** Trims and caps visible copy at `maxWords`, appending an ellipsis when shortened. */
export function truncateToWordCount(text: string, maxWords: number): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return trimmed;
  return `${words.slice(0, maxWords).join(' ')}…`;
}
