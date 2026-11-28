import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HiArrowLeft, HiArrowRight, HiCheckCircle } from 'react-icons/hi2';
import { PublicNav } from '../../_components/PublicNav';
import { PublicFooter } from '../../_components/PublicFooter';
import { ScrollToTop } from '../../_components/ScrollToTop';
import { getProductById } from '@/lib/products';
import { ProductDetailGallery } from './ProductDetailGallery';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id, { publishedOnly: true }).catch(() => null);
  if (!product) return { title: 'Product | Expert Media Solutions' };
  return {
    title: `${product.name} | Expert Media Solutions`,
    description: product.tagline || product.description || undefined,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id, { publishedOnly: true }).catch(() => null);
  if (!product) notFound();

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <PublicNav />

      <main id="main" className="mx-auto max-w-6xl px-6 py-10 sm:py-14">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition-colors hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-400"
        >
          <HiArrowLeft className="h-4 w-4" aria-hidden />
          All products
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-12">
          <ProductDetailGallery name={product.name} imageUrls={product.imageUrls} icon={product.icon} />

          <div>
            {product.category ? (
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
                {product.category}
              </p>
            ) : null}
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-4xl">
              {product.name}
            </h1>
            {product.tagline ? (
              <p className="mt-3 text-base font-medium text-red-600 dark:text-red-400 sm:text-lg">{product.tagline}</p>
            ) : null}
            {product.description ? (
              <p className="mt-5 whitespace-pre-wrap text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
                {product.description}
              </p>
            ) : null}

            {product.features.length ? (
              <div className="mt-8">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500">Features</h2>
                <ul className="mt-4 space-y-3">
                  {product.features.map((f) => (
                    <li key={f.title} className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
                      <HiCheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden />
                      <span>
                        <span className="font-medium text-neutral-900 dark:text-white">{f.title}</span>
                        {f.description ? (
                          <span className="mt-0.5 block text-neutral-600 dark:text-neutral-400">{f.description}</span>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {product.builtFor.length ? (
              <div className="mt-8">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500">Built for</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {product.builtFor.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/contacts"
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600"
              >
                Enquire about {product.name}
                <HiArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/store"
                className="inline-flex items-center rounded-lg border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-800 transition-colors hover:border-red-400 hover:text-red-600 dark:border-neutral-600 dark:text-neutral-200"
              >
                Browse the store
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
      <ScrollToTop />
    </div>
  );
}
