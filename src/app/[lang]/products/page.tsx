import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { PageHero } from '@/components/page-hero';
import { Reveal } from '@/components/reveal';

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={dict.productsPage.title}
        subtitle={dict.productsPage.subtitle}
        homeLabel={dict.nav.home}
      />
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {dict.products.items.map((product, i) => (
              <Reveal key={product.slug} delay={(i % 3) * 100}>
                <div className="group flex h-full flex-col border-t-2 border-amber bg-white transition-shadow hover:shadow-xl hover:shadow-forest/10">
                  <Link
                    href={`/${lang}/products/${product.slug}`}
                    className="relative block aspect-[4/3] overflow-hidden"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="font-display text-xl font-semibold text-forest uppercase">
                      <Link
                        href={`/${lang}/products/${product.slug}`}
                        className="transition-colors hover:text-amber"
                      >
                        {product.name}
                      </Link>
                    </h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/60">
                      {product.description}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <Link
                        href={`/${lang}/products/${product.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber"
                      >
                        {dict.productsPage.details}
                        <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                      <Link
                        href={`/${lang}/contact`}
                        className="inline-flex h-9 items-center bg-forest px-4 font-display text-xs font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-forest-light"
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
    </>
  );
}
