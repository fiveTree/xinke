import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Gauge, Zap } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { absUrl, localizedUrls } from '@/lib/site-url';
import { getCategories } from '@/lib/products-store';
import { PageHero } from '@/components/page-hero';
import { Reveal } from '@/components/reveal';

export const dynamic = 'force-dynamic';


export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = getDictionary(isLocale(lang) ? lang : 'en');
  const title = `${dict.products.heading} - Pellet Machine Manufacturer & Supplier | XINKE`;
  const description = dict.products.description;
  const path = '/products';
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

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const categories = await getCategories(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={dict.productsPage.title}
        subtitle={dict.productsPage.subtitle}
        homeLabel={dict.nav.home}
      />

      {/* Sticky category navigation */}
      <nav className="sticky top-16 z-30 border-b border-line bg-paper/95 backdrop-blur lg:top-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-stretch gap-1 overflow-x-auto">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/${lang}/products#${cat.id}`}
                className="flex shrink-0 items-center border-b-2 border-transparent px-3 py-3.5 font-display text-xs font-semibold tracking-widest whitespace-nowrap text-ink/60 uppercase transition-colors hover:border-amber hover:text-amber-dark sm:px-4 sm:text-sm"
              >
                {cat.shortName}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Category overview cards */}
      <section className="border-b border-line bg-sand/50 py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="font-display text-sm font-semibold tracking-[0.25em] text-amber-dark uppercase">
              {dict.products.categoriesLabel}
            </p>
          </Reveal>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat, i) => (
              <Reveal key={cat.id} delay={i * 80}>
                <Link
                  href={`/${lang}/products#${cat.id}`}
                  className="group relative block aspect-[4/3] overflow-hidden"
                >
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-pine-deep/90 via-pine-deep/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="font-display text-base leading-tight font-semibold text-white uppercase">
                      {cat.name}
                    </p>
                    <p className="mt-1 text-xs text-white/70">
                      {cat.items.length} {dict.productsPage.modelsLabel}
                    </p>
                  </div>
                  <span className="absolute top-0 left-0 h-1 w-10 bg-amber transition-all duration-300 group-hover:w-full" />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Category sections */}
      {categories.map((cat) => (
        <section key={cat.id} id={cat.id} className="scroll-mt-32 py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-pine pb-5">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-pine uppercase sm:text-3xl">
                    {cat.name}
                  </h2>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink/60">
                    {cat.desc}
                  </p>
                </div>
                <span className="font-display text-sm font-semibold tracking-widest text-amber-dark uppercase">
                  {cat.items.length} {dict.productsPage.modelsLabel}
                </span>
              </div>
            </Reveal>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {cat.items.map((product, i) => (
                <Reveal key={product.slug} delay={(i % 4) * 80}>
                  <div className="group flex h-full flex-col border-t-2 border-amber bg-white transition-shadow hover:shadow-xl hover:shadow-pine/10">
                    <Link
                      href={`/${lang}/products/${product.slug}`}
                      className="relative block aspect-[4/3] overflow-hidden bg-white"
                    >
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-contain p-3 transition-transform duration-700 group-hover:scale-105"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-base leading-snug font-semibold text-pine uppercase">
                        <Link
                          href={`/${lang}/products/${product.slug}`}
                          className="transition-colors hover:text-amber-dark"
                        >
                          {product.name}
                        </Link>
                      </h3>
                      {(product.power || product.output) && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {product.power && (
                            <span className="inline-flex items-center gap-1 bg-sand px-2 py-1 text-xs font-semibold text-pine">
                              <Zap className="size-3 text-amber-dark" />
                              {product.power}
                            </span>
                          )}
                          {product.output && (
                            <span className="inline-flex items-center gap-1 bg-sand px-2 py-1 text-xs font-semibold text-pine">
                              <Gauge className="size-3 text-amber-dark" />
                              {product.output}
                            </span>
                          )}
                        </div>
                      )}
                      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-ink/60">
                        {product.desc}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <Link
                          href={`/${lang}/products/${product.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-dark"
                        >
                          {dict.productsPage.details}
                          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                        <Link
                          href={`/${lang}/contact`}
                          className="inline-flex h-8 items-center bg-pine px-3.5 font-display text-[11px] font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-pine-light"
                        >
                          {dict.productsPage.inquiry}
                        </Link>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
