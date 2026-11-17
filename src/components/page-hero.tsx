import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { Locale } from '@/i18n/config';

interface PageHeroProps {
  lang: Locale;
  title: string;
  subtitle?: string;
  homeLabel: string;
}

export function PageHero({ lang, title, subtitle, homeLabel }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-ocean py-16 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 1px, transparent 12px)',
        }}
      />
      <div className="absolute inset-y-0 left-0 w-1.5 bg-crimson" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs font-medium tracking-widest text-white/50 uppercase">
          <Link href={`/${lang}`} className="transition-colors hover:text-crimson">
            {homeLabel}
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-crimson">{title}</span>
        </nav>
        <h1 className="mt-4 font-display text-4xl font-semibold text-white uppercase sm:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl leading-relaxed text-white/70">{subtitle}</p>
        )}
      </div>
    </section>
  );
}
