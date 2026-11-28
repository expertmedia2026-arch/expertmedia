'use client';

import { HiArrowRight } from 'react-icons/hi2';
import { LoadingLink, LinkSpinner } from '@/app/_components/LoadingLink';
import { RemoteImage } from '@/app/_components/RemoteImage';
import { productIcon, type ProductRow } from '@/lib/products-shared';

const heroPattern =
  "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")";

function truncate(text: string, max = 160) {
  const t = text.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max).replace(/\s+\S*$/, '').trim()}…`;
}

type Props = { product: ProductRow };

export function ProductCard({ product }: Props) {
  const Icon = productIcon(product.icon);
  const cover = product.imageUrls[0];
  const blurb = product.tagline || product.description;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
        {cover ? (
          <RemoteImage
            src={cover}
            alt={product.name}
            fill
            className="object-contain p-2 transition-transform duration-500 group-hover:scale-[1.02]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 to-red-950">
            <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: heroPattern }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <Icon className="h-16 w-16 text-red-300" aria-hidden />
            </div>
          </div>
        )}
        {product.category ? (
          <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white ring-1 ring-white/20 backdrop-blur-sm">
            {product.category}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-white">{product.name}</h3>
        {blurb ? (
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            {truncate(blurb)}
          </p>
        ) : (
          <div className="flex-1" />
        )}

        <LoadingLink
          href={`/products/${product.id}`}
          className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600"
          loadingLabel={
            <>
              <LinkSpinner className="h-4 w-4" />
              Loading…
            </>
          }
        >
          View Product detail
          <HiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </LoadingLink>
      </div>
    </article>
  );
}
