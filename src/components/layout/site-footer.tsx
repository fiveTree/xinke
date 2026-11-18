import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n';

interface SiteFooterProps {
  lang: Locale;
  dict: Dictionary;
}

export function SiteFooter({ lang, dict }: SiteFooterProps) {
  const quickLinks = [
    { href: `/${lang}`, label: dict.nav.home },
    { href: `/${lang}/products`, label: dict.nav.products },
    { href: `/${lang}/solutions`, label: dict.nav.solutions },
    { href: `/${lang}/about`, label: dict.nav.about },
    { href: `/${lang}/news`, label: dict.nav.news },
    { href: `/${lang}/cases`, label: dict.nav.cases },
    { href: `/${lang}/contact`, label: dict.nav.contact },
  ];

  const productLinks = dict.products.categories;

  return (
    <footer className="bg-pine-deep text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href={`/${lang}`} className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-mark.png" alt="XINKE" className="h-10 w-auto" />
              <span className="leading-none">
                <span className="block font-display text-lg font-semibold tracking-wide">
                  XIN<span className="text-amber">KE</span>
                </span>
                <span className="mt-0.5 block text-[10px] font-medium tracking-[0.2em] text-white/50">
                  HEAVY INDUSTRY
                </span>
              </span>
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-white/60">
              {dict.footer.description}
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-display text-sm font-semibold tracking-widest text-amber uppercase">
              {dict.footer.quickLinks}
            </h3>
            <ul className="mt-5 space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 transition-colors hover:text-amber"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Products */}
          <div>
            <h3 className="font-display text-sm font-semibold tracking-widest text-amber uppercase">
              {dict.footer.productsTitle}
            </h3>
            <ul className="mt-5 space-y-2.5">
              {productLinks.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/${lang}/products#${cat.id}`}
                    className="text-sm text-white/70 transition-colors hover:text-amber"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-sm font-semibold tracking-widest text-amber uppercase">
              {dict.footer.contactTitle}
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-amber" />
                <a
                  href={`tel:${dict.contactCta.phone.replace(/[^+\d]/g, '')}`}
                  className="transition-colors hover:text-amber"
                >
                  {dict.contactCta.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-amber" />
                <a
                  href={`mailto:${dict.contactCta.email}`}
                  className="transition-colors hover:text-amber"
                >
                  {dict.contactCta.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-amber" />
                <span>{dict.footer.address}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-white/50 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} Zhengzhou Xinke Heavy Industry Machinery Co., Ltd.{' '}
            {dict.footer.rights}
          </p>
          <p className="tracking-widest uppercase">
            Biomass Pellet Solutions
          </p>
        </div>
      </div>
    </footer>
  );
}
