import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { isLocale, locales } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { PageHero } from '@/components/page-hero';
import { Reveal } from '@/components/reveal';

type Dict = ReturnType<typeof getDictionary>;

function findProduct(dict: Dict, slug: string) {
  for (const category of dict.products.categories) {
    const product = category.items.find((item) => item.slug === slug);
    if (product) return { product, category };
  }
  return null;
}

export function generateStaticParams() {
  return locales.flatMap((lang) => {
    const dict = getDictionary(lang);
    return dict.products.categories.flatMap((category) =>
      category.items.map((product) => ({ lang, slug: product.slug })),
    );
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const found = findProduct(dict, slug);
  if (!found) notFound();
  const { product, category } = found;

  const others = category.items.filter((item) => item.slug !== slug).slice(0, 4);

  return (
    <>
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
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink/60 transition-colors hover:text-crimson"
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
                  className="object-cover"
                />
              </div>
            </Reveal>
            <div>
              {/* Category + specs */}
              <Reveal>
                <Link
                  href={`/${lang}/products#${category.id}`}
                  className="font-display text-sm font-semibold tracking-[0.25em] text-crimson uppercase transition-colors hover:text-crimson-dark"
                >
                  {category.name}
                </Link>
              </Reveal>

              {(product.power || product.output) && (
                <Reveal delay={60}>
                  <div className="mt-5 border border-line bg-white">
                    <h2 className="border-b border-line bg-sand/60 px-5 py-3 font-display text-sm font-semibold tracking-widest text-ocean uppercase">
                      {dict.productDetail.specsTitle}
                    </h2>
                    <dl className="divide-y divide-line">
                      {product.power && (
                        <div className="flex items-center justify-between px-5 py-3">
                          <dt className="text-sm text-ink/60">
                            {dict.productDetail.powerLabel}
                          </dt>
                          <dd className="font-display text-lg font-semibold text-ocean">
                            {product.power}
                          </dd>
                        </div>
                      )}
                      {product.output && (
                        <div className="flex items-center justify-between px-5 py-3">
                          <dt className="text-sm text-ink/60">
                            {dict.productDetail.outputLabel}
                          </dt>
                          <dd className="font-display text-lg font-semibold text-crimson">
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
                    <h2 className="mt-8 font-display text-2xl font-semibold text-ocean uppercase sm:text-3xl">
                      {dict.productDetail.featuresTitle}
                    </h2>
                  </Reveal>
                  <ul className="mt-6 space-y-3.5">
                    {product.features.map((feature, i) => (
                      <Reveal key={feature} delay={120 + i * 80}>
                        <li className="flex items-start gap-3 text-ink/80">
                          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-crimson" />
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
                    href={`/${lang}/contact`}
                    className="inline-flex h-12 items-center gap-2 bg-crimson px-7 font-display text-sm font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-crimson-dark"
                  >
                    {dict.productDetail.inquiryCta}
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href={`/${lang}/solutions`}
                    className="inline-flex h-12 items-center border-2 border-ocean px-7 font-display text-sm font-semibold tracking-widest text-ocean uppercase transition-colors hover:bg-ocean hover:text-white"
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
                <h2 className="font-display text-2xl font-semibold text-ocean uppercase sm:text-3xl">
                  {dict.productDetail.relatedTitle}
                </h2>
              </Reveal>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {others.map((item, i) => (
                  <Reveal key={item.slug} delay={i * 100}>
                    <Link
                      href={`/${lang}/products/${item.slug}`}
                      className="group block border-t-2 border-crimson bg-white transition-shadow hover:shadow-xl hover:shadow-ocean/10"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          loading="lazy"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-5">
                        <h3 className="font-display text-base leading-snug font-semibold text-ocean uppercase transition-colors group-hover:text-crimson">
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
        </div>
      </section>
    </>
  );
}
