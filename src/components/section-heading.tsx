import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Reveal } from '@/components/reveal';

interface SectionHeadingProps {
  eyebrow: string;
  heading: string;
  description?: string;
  align?: 'left' | 'center';
  dark?: boolean;
  cta?: { href: string; label: string };
}

export function SectionHeading({
  eyebrow,
  heading,
  description,
  align = 'center',
  dark = false,
  cta,
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        'mb-10 lg:mb-14',
        align === 'center' ? 'text-center' : 'text-left',
        cta && 'lg:mb-10',
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-6',
          align === 'center' && 'items-center',
          cta && 'lg:flex-row lg:items-end lg:justify-between',
        )}
      >
        <div className={cn(align === 'center' && !cta && 'max-w-2xl', cta && 'max-w-2xl', align === 'left' && 'max-w-2xl')}>
          <p
            className={cn(
              'font-display text-sm font-semibold tracking-[0.25em] uppercase',
              'text-amber-dark',
            )}
          >
            {eyebrow}
          </p>
          <h2
            className={cn(
              'mt-3 font-display text-3xl leading-tight font-semibold uppercase sm:text-4xl lg:text-[2.75rem]',
              dark ? 'text-white' : 'text-pine',
            )}
          >
            {heading}
          </h2>
          {description && (
            <p
              className={cn(
                'mt-4 text-base leading-relaxed',
                dark ? 'text-white/70' : 'text-ink/70',
              )}
            >
              {description}
            </p>
          )}
        </div>
        {cta && (
          <Link
            href={cta.href}
            className="inline-flex h-11 shrink-0 items-center border-2 border-amber-dark px-6 font-display text-sm font-semibold tracking-widest text-amber-dark uppercase transition-colors hover:bg-amber hover:border-amber hover:text-pine-deep"
          >
            {cta.label}
          </Link>
        )}
      </div>
    </Reveal>
  );
}
