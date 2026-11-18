'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, Menu, Phone, X } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n';

interface SiteHeaderProps {
  lang: Locale;
  dict: Dictionary;
}

export function SiteHeader({ lang, dict }: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { href: `/${lang}`, label: dict.nav.home },
    { href: `/${lang}/products`, label: dict.nav.products },
    { href: `/${lang}/solutions`, label: dict.nav.solutions },
    { href: `/${lang}/cases`, label: dict.nav.cases },
    { href: `/${lang}/about`, label: dict.nav.about },
    { href: `/${lang}/news`, label: dict.nav.news },
    { href: `/${lang}/contact`, label: dict.nav.contact },
  ];

  const isActive = (href: string) => {
    if (href === `/${lang}`) return pathname === href || pathname === `/${lang}/`;
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-pine-deep text-white/80">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <a
              href={`tel:${dict.header.topPhone.replace(/[^+\d]/g, '')}`}
              className="flex items-center gap-1.5 transition-colors hover:text-amber"
            >
              <Phone className="size-3.5" />
              <span className="hidden sm:inline">{dict.header.topPhone}</span>
            </a>
            <a
              href={`mailto:${dict.header.topEmail}`}
              className="flex items-center gap-1.5 transition-colors hover:text-amber"
            >
              <Mail className="size-3.5" />
              <span className="hidden md:inline">{dict.header.topEmail}</span>
            </a>
          </div>
          <LanguageSwitcher lang={lang} />
        </div>
      </div>

      {/* Main bar */}
      <div
        className={cn(
          'bg-pine transition-shadow duration-300',
          scrolled && 'shadow-lg shadow-black/20',
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-18 lg:px-8">
          {/* Logo */}
          <Link href={`/${lang}`} className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-mark.png"
              alt="XINKE"
              className="h-10 w-auto"
            />
            <span className="leading-none">
              <span className="block font-display text-lg font-semibold tracking-wide text-white">
                XIN<span className="text-amber">KE</span>
              </span>
              <span className="mt-0.5 block text-[10px] font-medium tracking-[0.2em] text-white/60">
                HEAVY INDUSTRY
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative px-3.5 py-2 text-sm font-medium tracking-wide text-white/80 transition-colors hover:text-white',
                  isActive(item.href) && 'text-white',
                )}
              >
                {item.label}
                <span
                  className={cn(
                    'absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left scale-x-0 bg-amber transition-transform duration-300',
                    isActive(item.href) && 'scale-x-100',
                  )}
                />
              </Link>
            ))}
            <Link
              href={`/${lang}/contact`}
              className="ml-3 inline-flex h-10 items-center bg-amber px-5 font-display text-sm font-semibold tracking-wider text-pine-deep uppercase transition-colors clip-corner hover:bg-amber-dark hover:text-white"
            >
              {dict.header.getQuote}
            </Link>
          </nav>

          {/* Mobile menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="inline-flex size-11 items-center justify-center text-white lg:hidden"
              aria-label={dict.header.openMenu}
            >
              <Menu className="size-6" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-80 border-l-0 bg-pine p-0 text-white [&>button]:text-white"
            >
              <SheetHeader className="border-b border-white/10 px-6 py-5">
                <SheetTitle className="flex items-center gap-2.5 text-left">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo-mark.png" alt="XINKE" className="h-9 w-auto" />
                  <span className="font-display text-base font-semibold tracking-wide text-white">
                    XIN<span className="text-amber">KE</span>
                  </span>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col px-2 py-4">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'flex min-h-11 items-center border-l-2 border-transparent px-4 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white',
                      isActive(item.href) && 'border-amber bg-white/5 text-white',
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto border-t border-white/10 p-6">
                <Link
                  href={`/${lang}/contact`}
                  onClick={() => setOpen(false)}
                  className="flex h-11 items-center justify-center bg-amber font-display text-sm font-semibold tracking-wider text-pine-deep uppercase clip-corner"
                >
                  {dict.header.getQuote}
                </Link>
                <div className="mt-4 space-y-2 text-xs text-white/60">
                  <p className="flex items-center gap-2">
                    <Phone className="size-3.5" /> {dict.header.topPhone}
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="size-3.5" /> {dict.header.topEmail}
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function MobileMenuClose({ label }: { label: string }) {
  return (
    <span aria-label={label} className="sr-only">
      <X className="size-4" />
    </span>
  );
}
