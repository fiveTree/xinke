import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { PageHero } from '@/components/page-hero';
import { Reveal } from '@/components/reveal';

export default async function NewsPage({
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
        title={dict.newsPage.title}
        subtitle={dict.newsPage.subtitle}
        homeLabel={dict.nav.home}
      />
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {dict.news.items.map((item, i) => (
              <Reveal key={item.slug} delay={i * 100}>
                <article className="group flex h-full flex-col bg-white transition-shadow hover:shadow-xl hover:shadow-pine/10">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-4 left-4 bg-pine px-2.5 py-1 text-xs font-semibold tracking-wider text-white uppercase">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <time className="text-xs font-medium tracking-wider text-ink/50 uppercase">
                      {item.date}
                    </time>
                    <h2 className="mt-2 font-display text-xl leading-snug font-semibold text-pine transition-colors group-hover:text-amber-dark">
                      {item.title}
                    </h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/60">
                      {item.excerpt}
                    </p>
                    <Link
                      href={`/${lang}/contact`}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-dark"
                    >
                      {dict.news.readMore}
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
