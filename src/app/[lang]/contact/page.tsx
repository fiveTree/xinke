import { notFound } from 'next/navigation';
import { Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { absUrl, localizedUrls } from '@/lib/site-url';
import { PageHero } from '@/components/page-hero';
import { Reveal } from '@/components/reveal';
import { ContactForm } from '@/components/contact-form';


export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = getDictionary(isLocale(lang) ? lang : 'en');
  const title = `${dict.contactPage.title} | XINKE`;
  const description = dict.contactPage.subtitle;
  const path = '/contact';
  return {
    title,
    description,
    keywords: dict.seo.keywords,
    alternates: {
      canonical: absUrl(`/${lang}${path}`),
      languages: localizedUrls(path),
    },
    openGraph: {
      type: 'website',
      title,
      description,
      images: [{ url: absUrl('/og-cover.jpg') }],
    },
  };
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ product?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const { product } = await searchParams;
  const productName = product?.trim().slice(0, 120) || undefined;

  const contactItems = [
    {
      icon: Phone,
      label: dict.contactCta.phoneLabel,
      value: dict.contactCta.phone,
      href: `tel:${dict.contactCta.phone.replace(/[^+\d]/g, '')}`,
    },
    {
      icon: Mail,
      label: dict.contactCta.emailLabel,
      value: dict.contactCta.email,
      href: `mailto:${dict.contactCta.email}`,
    },
    {
      icon: MessageSquare,
      label: dict.contactCta.whatsappLabel,
      value: dict.contactCta.whatsapp,
    },
    {
      icon: MapPin,
      label: dict.contactPage.addressLabel,
      value: dict.footer.address,
    },
  ];

  return (
    <>
      <PageHero
        lang={lang}
        title={dict.contactPage.title}
        subtitle={dict.contactPage.subtitle}
        homeLabel={dict.nav.home}
      />
      <section className="py-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:gap-16 lg:px-8">
          {/* Info cards */}
          <div className="space-y-5 lg:col-span-2">
            {contactItems.map((item, i) => (
              <Reveal key={item.label} delay={i * 80}>
                <div className="flex items-center gap-4 border border-line bg-white p-5">
                  <span className="flex size-12 shrink-0 items-center justify-center bg-pine text-white clip-corner">
                    <item.icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium tracking-widest text-ink/50 uppercase">
                      {item.label}
                    </p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="mt-0.5 block truncate font-display text-lg font-semibold text-pine transition-colors hover:text-amber-dark"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="mt-0.5 font-display text-lg font-semibold text-pine">
                        {item.value}
                      </p>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Form */}
          <Reveal className="lg:col-span-3" delay={120}>
            <div className="border-t-2 border-amber bg-white p-6 sm:p-8">
              <h2 className="font-display text-2xl font-semibold text-pine uppercase">
                {dict.contactPage.formTitle}
              </h2>
              <div className="mt-6">
                <ContactForm dict={dict.form} productName={productName} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
