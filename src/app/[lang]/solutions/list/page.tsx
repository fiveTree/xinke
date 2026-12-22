import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { absUrl, localizedUrls } from '@/lib/site-url';
import { getSolutionsByCategory } from '@/lib/solutions-store';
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
  const title = `${dict.solutions.listHeading} | XINKE`;
  const description = dict.solutions.listDescription;
  const path = '/solutions/list';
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

export default async function SolutionListPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const groups = await getSolutionsByCategory(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={dict.solutions.listHeading}
        subtitle={dict.solutions.listDescription}
        homeLabel={dict.nav.home}
      />

      {/* Sticky category navigation */}
      <nav className="sticky top-16 z-30 border-b border-line bg-paper/95 backdrop-blur lg:top-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-stretch gap-1 overflow-x-auto">
            {groups.map((group) => (
              <Link
                key={group.categoryId}
                href={`/${lang}/solutions/list#${group.categoryId}`}
                className="flex shrink-0 items-center border-b-2 border-transparent px-3 py-3.5 font-display text-xs font-semibold tracking-widest whitespace-nowrap text-ink/60 uppercase transition-colors hover:border-amber hover:text-amber-dark sm:px-4 sm:text-sm"
              >
                {dict.solutions.categories[group.categoryId].name}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Category sections */}
      {groups.map((group, gi) => {
        const cat = dict.solutions.categories[group.categoryId];
        return (
          <section
            key={group.categoryId}
            id={group.categoryId}
            className={`scroll-mt-32 py-14 lg:py-16 ${gi % 2 === 1 ? 'bg-sand' : ''}`}
          >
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
                    {group.items.length}
                  </span>
                </div>
              </Reveal>

              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item, i) => (
                  <Reveal key={item.slug} delay={(i % 3) * 100}>
                    <div className="group flex h-full flex-col border-t-2 border-amber bg-white transition-shadow hover:shadow-xl hover:shadow-pine/10">
                      <Link
                        href={`/${lang}/solutions/detail/${item.slug}`}
                        className="relative block aspect-[4/3] overflow-hidden bg-white"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </Link>
                      <div className="flex grow flex-col p-5">
                        <h3 className="font-display text-lg font-semibold text-pine uppercase transition-colors group-hover:text-amber-dark">
                          {item.name}
                        </h3>
                        <p className="mt-2 line-clamp-2 grow text-sm leading-relaxed text-ink/60">
                          {item.scenario}
                        </p>
                        <Link
                          href={`/${lang}/solutions/detail/${item.slug}`}
                          className="mt-4 inline-flex items-center gap-1.5 font-display text-xs font-semibold tracking-widest text-amber-dark uppercase transition-colors hover:text-pine"
                        >
                          {dict.solutions.detailLabel}
                          <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
