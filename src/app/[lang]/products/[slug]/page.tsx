import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { getProductBySlug } from '@/lib/products-store';
import { absUrl, BRAND, localizedUrls } from '@/lib/site-url';
import { PageHero } from '@/components/page-hero';
import { Reveal } from '@/components/reveal';

export const dynamic = 'force-dynamic';

function clampText(text: string, max = 160): string {
  const t = text.trim().replace(/\s+/g, ' ');
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const found = await getProductBySlug(lang, slug);
  if (!found) notFound();
  const { product, category } = found;
  const dict = getDictionary(lang);
  // SEO 标题公式：【型号/产能】+ 核心原料 + 设备类型 + Manufacturer
  const title = `${product.name} ${product.power} - ${category.name} Manufacturer | XINKE`;
  const description = clampText(product.desc);
  const relPath = `/${lang}/products/${product.slug}`;
  return {
    title,
    description,
    keywords: dict.seo.keywords,
    alternates: {
      canonical: absUrl(relPath),
      languages: localizedUrls(`/products/${product.slug}`),
    },
    openGraph: {
      type: 'website',
      title,
      description,
      images: [{ url: absUrl(product.image), alt: product.name }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const found = await getProductBySlug(lang, slug);
  if (!found) notFound();
  const { product, category, related: others } = found;

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: absUrl(product.image),
    description: product.desc,
    brand: { '@type': 'Brand', name: 'XINKE' },
    manufacturer: { '@type': 'Organization', name: BRAND.companyName },
    category: category.name,
    url: absUrl(`/${lang}/products/${product.slug}`),
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Power', value: product.power },
      { '@type': 'PropertyValue', name: 'Output', value: product.output },
    ],
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: dict.nav.home, item: absUrl(`/${lang}`) },
      { '@type': 'ListItem', position: 2, name: dict.nav.products, item: absUrl(`/${lang}/products`) },
      { '@type': 'ListItem', position: 3, name: product.name },
    ],
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: dict.seo.productFaqs.map((item) => ({
      '@type': 'Question',
      name: item.q.replaceAll('{product}', product.name),
      acceptedAnswer: { '@type': 'Answer', text: item.a.replaceAll('{product}', product.name) },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <PageHero
        lang={lang}
        title={product.name}
        subtitle={product.desc}
        homeLabel={dict.nav.home}
      />

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href={`/${lang}/products#${category.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink/60 transition-colors hover:text-amber-dark"
          >
            <ArrowLeft className="size-4" />
            {dict.productDetail.backToProducts}
          </Link>

          <div className="mt-8 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <div className="relative aspect-square overflow-hidden border border-line bg-white">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-4"
                />
              </div>
            </Reveal>
            <div>
              {/* Category + specs */}
              <Reveal>
                <Link
                  href={`/${lang}/products#${category.id}`}
                  className="font-display text-sm font-semibold tracking-[0.25em] text-amber-dark uppercase transition-colors hover:text-pine"
                >
                  {category.name}
                </Link>
              </Reveal>

              {/* Product name */}
              <Reveal delay={30}>
                <h1 className="mt-3 font-display text-3xl font-semibold text-pine uppercase sm:text-4xl">
                  {product.name}
                </h1>
              </Reveal>

              {(product.power || product.output) && (
                <Reveal delay={60}>
                  <div className="mt-5 border border-line bg-white">
                    <h2 className="border-b border-line bg-sand/60 px-5 py-3 font-display text-sm font-semibold tracking-widest text-pine uppercase">
                      {dict.productDetail.specsTitle}
                    </h2>
                    <dl className="divide-y divide-line">
                      <div className="flex items-center justify-between px-5 py-3">
                        <dt className="text-sm text-ink/60">
                          {dict.productDetail.categoryLabel}
                        </dt>
                        <dd className="font-display text-lg font-semibold text-pine">
                          {category.name}
                        </dd>
                      </div>
                      {product.power && (
                        <div className="flex items-center justify-between px-5 py-3">
                          <dt className="text-sm text-ink/60">
                            {dict.productDetail.powerLabel}
                          </dt>
                          <dd className="font-display text-lg font-semibold text-pine">
                            {product.power}
                          </dd>
                        </div>
                      )}
                      {product.output && (
                        <div className="flex items-center justify-between px-5 py-3">
                          <dt className="text-sm text-ink/60">
                            {dict.productDetail.outputLabel}
                          </dt>
                          <dd className="font-display text-lg font-semibold text-amber-dark">
                            {product.output}
                          </dd>
                        </div>
                      )}
                    </dl>
                    <p className="border-t border-line px-5 py-2.5 text-xs text-ink/50">
                      {dict.productDetail.capacityNote}
                    </p>
                  </div>
                </Reveal>
              )}

              {product.features.length > 0 && (
                <>
                  <Reveal delay={100}>
                    <h2 className="mt-8 font-display text-2xl font-semibold text-pine uppercase sm:text-3xl">
                      {dict.productDetail.featuresTitle}
                    </h2>
                  </Reveal>
                  <ul className="mt-6 space-y-3.5">
                    {product.features.map((feature, i) => (
                      <Reveal key={feature} delay={120 + i * 80}>
                        <li className="flex items-start gap-3 text-ink/80">
                          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-amber-dark" />
                          {feature}
                        </li>
                      </Reveal>
                    ))}
                  </ul>
                </>
              )}

              <Reveal delay={160}>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    href={`/${lang}/contact?product=${encodeURIComponent(product.name)}`}
                    className="inline-flex h-12 items-center gap-2 bg-amber px-7 font-display text-sm font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner hover:bg-amber-dark"
                  >
                    {dict.productDetail.inquiryCta}
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href={`/${lang}/solutions`}
                    className="inline-flex h-12 items-center border-2 border-pine px-7 font-display text-sm font-semibold tracking-widest text-pine uppercase transition-colors hover:bg-pine hover:text-white"
                  >
                    {dict.solutions.cta}
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Related products */}
          {others.length > 0 && (
            <div className="mt-16 lg:mt-24">
              <Reveal>
                <h2 className="font-display text-2xl font-semibold text-pine uppercase sm:text-3xl">
                  {dict.productDetail.relatedTitle}
                </h2>
              </Reveal>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {others.map((item, i) => (
                  <Reveal key={item.slug} delay={i * 100}>
                    <Link
                      href={`/${lang}/products/${item.slug}`}
                      className="group block border-t-2 border-amber bg-white transition-shadow hover:shadow-xl hover:shadow-pine/10"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-white">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          loading="lazy"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-contain p-3 transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-5">
                        <h3 className="font-display text-base leading-snug font-semibold text-pine uppercase transition-colors group-hover:text-amber-dark">
                          {item.name}
                        </h3>
                        {(item.power || item.output) && (
                          <p className="mt-2 text-xs font-semibold text-ink/50">
                            {[item.power, item.output].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {/* FAQ 下沉 */}
          <section className="mt-16 lg:mt-24" id="faq">
            <Reveal>
              <h2 className="font-display text-2xl font-semibold text-pine uppercase sm:text-3xl">
                {dict.seo.productFaqTitle}
              </h2>
            </Reveal>
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              {dict.seo.productFaqs.map((item, i) => (
                <Reveal key={i} delay={i * 60}>
                  <div className="h-full border border-line bg-white p-6">
                    <h3 className="font-display text-lg leading-snug font-semibold text-pine">
                      {item.q.replaceAll('{product}', product.name)}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink/60">
                      {item.a.replaceAll('{product}', product.name)}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={120}>
              <p className="mt-8 text-sm text-ink/60">
                {dict.seo.faqCta}{' '}
                <Link
                  href={`/${lang}/contact?product=${encodeURIComponent(product.name)}`}
                  className="font-semibold text-amber-dark underline-offset-4 hover:underline"
                >
                  {dict.nav.contact}
                </Link>
              </p>
            </Reveal>
          </section>
        </div>
      </section>
    </>
  );
}
