'use client';

import { useState } from 'react';
import { RemoteImage } from '@/app/_components/RemoteImage';
import { productIcon } from '@/lib/products-shared';

const heroPattern =
  "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")";

type Props = {
  name: string;
  imageUrls: string[];
  icon: string;
};

export function ProductDetailGallery({ name, imageUrls, icon }: Props) {
  const [active, setActive] = useState(0);
  const Icon = productIcon(icon);
  const current = imageUrls[active];

  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-neutral-200/90 bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900">
        {current ? (
          <RemoteImage
            src={current}
            alt={name}
            fill
            priority
            className="object-contain p-2"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 to-red-950">
            <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: heroPattern }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <Icon className="h-24 w-24 text-red-300" aria-hidden />
            </div>
          </div>
        )}
      </div>

      {imageUrls.length > 1 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {imageUrls.map((url, i) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                className={`relative h-16 w-24 overflow-hidden rounded-lg ring-2 transition ${
                  i === active
                    ? 'ring-red-500 shadow-md'
                    : 'ring-transparent opacity-80 hover:opacity-100 hover:ring-neutral-300 dark:hover:ring-neutral-600'
                }`}
                aria-label={`View image ${i + 1}`}
                aria-pressed={i === active}
              >
                <RemoteImage src={url} alt="" fill className="object-cover" sizes="96px" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
