import Link from 'next/link';
import type { Metadata } from 'next';
import { HiArrowRight } from 'react-icons/hi2';
import { PublicNav } from '../_components/PublicNav';
import { PublicFooter } from '../_components/PublicFooter';
import { ScrollToTop } from '../_components/ScrollToTop';
import { getFeaturedStoreItemsForHome } from '@/lib/store-public';
import { getProducts } from '@/lib/products';
import type { ProductRow } from '@/lib/products-shared';
import { StoreCard } from '../store/StoreCard';
import { ProductCard } from './ProductCard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Products | Expert Media Solutions',
  description:
    'RobEMS, LapEMS, SalEMS, EduEMS and DatEMS — robotics, hardware, learning and data products from Expert Media Solutions.',
};

const heroPattern =
  "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")";

function anchorFor(p: ProductRow) {
  return p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export default async function ProductsPage() {
  const [products, featured] = await Promise.all([
    getProducts({ publishedOnly: true }).catch(() => [] as ProductRow[]),
    getFeaturedStoreItemsForHome().then((items) => items.slice(0, 3)),
  ]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <PublicNav />

      <section className="relative overflow-hidden bg-gradient-to-br from-neutral-950 via-neutral-900 to-red-950 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{ backgroundImage: heroPattern }} />
        <div className="absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-red-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-6 py-20 sm:py-24 lg:py-28">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-red-300/95">Our products</p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-[3.25rem]">
            Technology products built for real work
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">
            Robotics, hardware, learning and data — product lines from Expert Media Solutions, each backed by our team
            from first conversation to support.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {products.map((p) => (
              <a
                key={p.id}
                href={`#${anchorFor(p)}`}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-neutral-200 transition-colors hover:border-red-400/60 hover:bg-white/10 hover:text-white"
              >
                {p.name}
              </a>
            ))}
          </div>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-transparent via-red-500/60 to-transparent" />
      </section>

      <main id="main" className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="mb-10 max-w-2xl">
          <h2 className="border-l-8 border-red-500 pl-4 text-2xl font-semibold sm:text-3xl">Product lines</h2>
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 sm:text-base">
            Looking for scholarships, internships or talent programs? Those live under{' '}
            <Link href="/services" className="font-medium text-red-600 underline-offset-2 hover:underline dark:text-red-400">
              Services
            </Link>
            .
          </p>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/60 px-8 py-14 text-center text-sm text-neutral-700 dark:border-neutral-600 dark:bg-neutral-900/40 dark:text-neutral-300">
            Our product lineup is being updated. Contact us to hear about what we offer.
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {products.map((p) => (
              <li key={p.id} id={anchorFor(p)} className="scroll-mt-28">
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        )}

        <section className="mt-20">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="border-l-8 border-red-500 pl-4 text-2xl font-semibold sm:text-3xl">Available in the store</h2>
              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 sm:text-base">
                Featured items you can order online today.
              </p>
            </div>
            <Link
              href="/store"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400"
            >
              Visit the store
              <HiArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          {featured.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/60 px-8 py-14 text-center dark:border-neutral-600 dark:bg-neutral-900/40">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">
                No featured store items right now. Browse the full store or contact us for a quote.
              </p>
              <Link
                href="/store"
                className="mt-6 inline-block rounded bg-red-500 px-6 py-2 text-sm font-medium text-white hover:bg-red-600"
              >
                Browse the store
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item) => (
                <li key={item.id}>
                  <StoreCard product={item} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <section className="border-t border-red-400/30 bg-gradient-to-r from-red-600 to-red-500 px-6 py-14 text-center text-white sm:py-16">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-2xl font-semibold sm:text-3xl">Not sure which product fits?</h2>
          <p className="mt-3 text-sm text-white/90 sm:text-base">
            Tell us what you&apos;re trying to achieve and we&apos;ll recommend the right setup, timeline and budget.
          </p>
          <Link
            href="/contacts"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-white px-8 py-3 text-sm font-semibold text-red-600 shadow-md transition-transform hover:scale-[1.02] hover:bg-neutral-50"
          >
            Talk to our team
          </Link>
        </div>
      </section>

      <PublicFooter />
      <ScrollToTop />
    </div>
  );
}
