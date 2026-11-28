'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { RemoteImage } from '@/app/_components/RemoteImage';
import {
  heroAlignBoxClass,
  heroAlignFlexClass,
  heroAlignTextClass,
  type HeroSlideContent,
} from '@/lib/hero-shared';

export type HeroSliderSlide = HeroSlideContent & { url: string };

type Props = {
  slides: HeroSliderSlide[];
  intervalMs?: number;
};

export function HeroSlider({ slides, intervalMs = 5000 }: Props) {
  const [index, setIndex] = useState(0);
  const active = slides[index] ?? slides[0];

  useEffect(() => {
    if (!slides || slides.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [slides, intervalMs]);

  if (!active) return null;

  const align = active.align ?? 'CENTER';

  return (
    <section className="relative flex min-h-0 w-full flex-1 items-center overflow-hidden bg-black px-6 py-10 sm:px-10 sm:py-12 md:px-14 md:py-16 lg:px-20">
      {slides.map((slide, i) => (
        <RemoteImage
          key={`${slide.url}-${i}`}
          src={slide.url}
          alt=""
          fill
          priority={i === 0}
          sizes="100vw"
          className={
            'pointer-events-none select-none object-cover transition-opacity duration-700 ' +
            (i === index ? 'opacity-65' : 'opacity-0')
          }
          aria-hidden
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/35" />
      <div
        key={index}
        className={`relative w-full md:w-1/2 ${heroAlignBoxClass(align)} ${heroAlignTextClass(align)}`}
      >
        {active.category?.trim() ? (
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-red-300">
            {active.category.trim()}
          </p>
        ) : null}
        {active.headline?.trim() ? (
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {active.headline.trim()}
          </h1>
        ) : null}
        {active.body?.trim() ? (
          <p className="mt-4 text-base text-gray-200 sm:text-lg">{active.body.trim()}</p>
        ) : null}
        {(active.buttonEnabled && active.buttonLabel) ||
        (active.secondaryEnabled && active.secondaryLabel) ? (
          <div className={`flex flex-wrap items-center gap-3 pt-6 ${heroAlignFlexClass(align)}`}>
            {active.buttonEnabled && active.buttonLabel ? (
              <Link
                href={active.buttonHref || '#services'}
                className="inline-flex items-center justify-center rounded-md bg-red-500 px-6 py-3 text-sm font-medium text-white hover:bg-red-600"
              >
                {active.buttonLabel}
              </Link>
            ) : null}
            {active.secondaryEnabled && active.secondaryLabel ? (
              <Link
                href={active.secondaryHref || '/contacts'}
                className="inline-flex items-center justify-center rounded-md border border-white/50 bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm hover:bg-white/20"
              >
                {active.secondaryLabel}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
      {slides.length > 1 ? (
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={
                'h-2 w-2 rounded-full transition ' +
                (i === index ? 'bg-white' : 'bg-white/40 hover:bg-white/70')
              }
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
