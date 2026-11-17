'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Check, Globe } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { localeNames, locales, type Locale } from '@/i18n/config';

export function LanguageSwitcher({ lang }: { lang: Locale }) {
  const pathname = usePathname();

  const localizedPath = (locale: Locale) => {
    const parts = pathname.split('/');
    parts[1] = locale;
    return parts.join('/') || `/${locale}`;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/20 px-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none"
        aria-label="Language"
      >
        <Globe className="size-4" />
        <span className="hidden sm:inline">{localeNames[lang]}</span>
        <span className="sm:hidden">{lang.toUpperCase()}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        {locales.map((locale) => (
          <DropdownMenuItem key={locale} asChild>
            <Link
              href={localizedPath(locale)}
              className="flex w-full items-center justify-between"
            >
              {localeNames[locale]}
              {locale === lang && <Check className="size-4 text-amber-dark" />}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
