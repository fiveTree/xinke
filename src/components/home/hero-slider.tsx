'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Dictionary } from '@/i18n';

type Slide = Dictionary['hero']['slides'][number];

interface HeroSliderProps {
  slides: Slide[];
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback(
    (dir: 1 | -1) => {
      setIndex((i) => (i + dir + slides.length) % slides.length);
    },
    [slides.length],
  );

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  return (
    <section
      className="relative h-[560px] overflow-hidden bg-pine-deep sm:h-[600px] lg:h-[680px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {slides.map((slide, i) => (
        <div
          key={slide.title}
          className={cn(
            'absolute inset-0 transition-opacity duration-1000',
            i === index ? 'z-10 opacity-100' : 'z-0 opacity-0',
          )}
          aria-hidden={i !== index}
        >
          <div className="absolute inset-0 overflow-hidden">
            <Image
              src={slide.image}
              alt={slide.eyebrow}
              fill
              priority={i === 0}
              fetchPriority={i === 0 ? 'high' : 'auto'}
              sizes="100vw"
              className={cn(
                'object-cover',
                i === index && 'hero-kenburns',
              )}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-pine-deep/95 via-pine-deep/70 to-pine-deep/20" />

          <div className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 border-l-4 border-amber bg-white/5 px-4 py-1.5 font-display text-sm font-medium tracking-[0.2em] text-amber uppercase backdrop-blur-sm">
                {slide.eyebrow}
              </p>
              <h1 className="mt-5 font-display text-4xl leading-[1.08] font-semibold text-white uppercase sm:text-5xl lg:text-6xl">
                {slide.title}
              </h1>
              <ul className="mt-6 space-y-2.5">
                {slide.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm text-white/85 sm:text-base"
                  >
                    <span className="mt-2 size-1.5 shrink-0 rotate-45 bg-amber" />
                    {point}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Link
                  href={slide.href}
                  className="inline-flex h-12 items-center bg-amber px-7 font-display text-sm font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner hover:bg-amber-dark"
                >
                  {slide.cta}
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Arrows */}
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous slide"
        className="absolute top-1/2 left-3 z-20 hidden size-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/20 text-white backdrop-blur-sm transition-colors hover:border-amber-dark hover:bg-amber-dark sm:flex"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next slide"
        className="absolute top-1/2 right-3 z-20 hidden size-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/20 text-white backdrop-blur-sm transition-colors hover:border-amber-dark hover:bg-amber-dark sm:flex"
      >
        <ChevronRight className="size-6" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {slides.map((slide, i) => (
          <button
            key={slide.title}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={cn(
              'h-1 transition-all duration-500',
              i === index ? 'w-10 bg-amber' : 'w-5 bg-white/40 hover:bg-white/70',
            )}
          />
        ))}
      </div>
    </section>
  );
}
