import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import '../globals.css';
import { isLocale, localeHtmlLang, locales, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { absUrl, BRAND, getSiteOrigin, localizedUrls } from '@/lib/site-url';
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
  const locale = isLocale(lang) ? lang : 'en';
  const dict = getDictionary(locale);
  const origin = getSiteOrigin();
  const title = dict.meta.title;
  const description = dict.meta.description;
  return {
    metadataBase: new URL(origin),
    title,
    description,
    keywords: dict.seo.keywords,
    alternates: {
      canonical: `${origin}/${locale}`,
      languages: localizedUrls('', origin),
    },
    openGraph: {
      type: 'website',
      url: `${origin}/${locale}`,
      siteName: BRAND.siteName,
      title,
      description,
      locale: locale.replace('-', '_'),
      images: [{ url: absUrl('/og-cover.jpg'), width: 1200, height: 630, alt: BRAND.companyName }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [absUrl('/og-cover.jpg')],
    },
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

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND.companyName,
    alternateName: BRAND.brandName,
    url: getSiteOrigin(),
    logo: absUrl('/logo.png'),
    description: dict.meta.description,
    email: dict.header.topEmail,
    telephone: dict.header.topPhone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Zhengzhou',
      addressRegion: 'Henan',
      addressCountry: 'CN',
      streetAddress: 'Huaixi Industrial Park',
    },
    sameAs: BRAND.sameAs,
  };

  const webSiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND.brandName,
    alternateName: BRAND.siteName,
    url: getSiteOrigin(),
    description: dict.meta.description,
    inLanguage: locales.map((l) => localeHtmlLang[l as Locale]),
    publisher: { '@type': 'Organization', name: BRAND.companyName, logo: absUrl('/logo.png') },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${getSiteOrigin()}/${locale}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang={localeHtmlLang[locale]} className="scroll-smooth" data-scroll-behavior="smooth">
      <body className="bg-paper font-sans text-ink antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteLd) }}
        />
        <Script
          id="ms-clarity"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "zxy6waajr4");`,
          }}
        />
        <Script
          id="gtag-loader"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-7FQ68FWE2V"
        />
        <Script
          id="gtag-base"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-7FQ68FWE2V');`,
          }}
        />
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
