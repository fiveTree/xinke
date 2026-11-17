import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { isLocale, locales } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { PageHero } from '@/components/page-hero';
import { Reveal } from '@/components/reveal';

export function generateStaticParams() {
  return locales.flatMap((lang) => {
    const dict = getDictionary(lang);
    return dict.products.items.map((product) => ({
      lang,
      slug: product.slug,
    }));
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
  const product = dict.products.items.find((item) => item.slug === slug);
  if (!product) notFound();

  const others = dict.products.items.filter((item) => item.slug !== slug).slice(0, 3);

  return (
    <>
      <PageHero
        lang={lang}
        title={product.name}
        subtitle={product.description}
        homeLabel={dict.nav.home}
      />

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href={`/${lang}/products`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink/60 transition-colors hover:text-amber"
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
              <Reveal>
                <h2 className="font-display text-2xl font-semibold text-forest uppercase sm:text-3xl">
                  {dict.productDetail.featuresTitle}
                </h2>
              </Reveal>
              <ul className="mt-6 space-y-3.5">
                {product.features.map((feature, i) => (
                  <Reveal key={feature} delay={i * 80}>
                    <li className="flex items-start gap-3 text-ink/80">
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-amber" />
                      {feature}
                    </li>
                  </Reveal>
                ))}
              </ul>
              <Reveal delay={120}>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    href={`/${lang}/contact`}
                    className="inline-flex h-12 items-center gap-2 bg-amber px-7 font-display text-sm font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-amber-dark"
                  >
                    {dict.productDetail.inquiryCta}
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href={`/${lang}/solutions`}
                    className="inline-flex h-12 items-center border-2 border-forest px-7 font-display text-sm font-semibold tracking-widest text-forest uppercase transition-colors hover:bg-forest hover:text-white"
                  >
                    {dict.solutions.cta}
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Related products */}
          <div className="mt-16 lg:mt-24">
            <Reveal>
              <h2 className="font-display text-2xl font-semibold text-forest uppercase sm:text-3xl">
                {dict.productDetail.relatedTitle}
              </h2>
            </Reveal>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((item, i) => (
                <Reveal key={item.slug} delay={i * 100}>
                  <Link
                    href={`/${lang}/products/${item.slug}`}
                    className="group block border-t-2 border-amber bg-white transition-shadow hover:shadow-xl hover:shadow-forest/10"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-lg font-semibold text-forest uppercase transition-colors group-hover:text-amber">
                        {item.name}
                      </h3>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
