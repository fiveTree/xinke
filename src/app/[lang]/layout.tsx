import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import '../globals.css';
import { isLocale, localeHtmlLang, locales, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { FloatingContact } from '@/components/floating-contact';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = getDictionary(isLocale(lang) ? lang : 'en');
  return {
    title: dict.meta.title,
    description: dict.meta.description,
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const dict = getDictionary(locale);

  return (
    <html lang={localeHtmlLang[locale]} className="scroll-smooth" data-scroll-behavior="smooth">
      <body className="bg-paper font-sans text-ink antialiased">
        <SiteHeader lang={locale} dict={dict} />
        <main>{children}</main>
        <SiteFooter lang={locale} dict={dict} />
        <FloatingContact
          phone={dict.header.topPhone}
          email={dict.header.topEmail}
          whatsappLabel={dict.float.whatsappLabel}
          emailLabel={dict.float.emailLabel}
          backToTop={dict.float.backToTop}
        />
      </body>
    </html>
  );
}
