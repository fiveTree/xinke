import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Factory, Target } from 'lucide-react';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { absUrl, localizedUrls } from '@/lib/site-url';
import { PageHero } from '@/components/page-hero';
import { Reveal } from '@/components/reveal';


export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = getDictionary(isLocale(lang) ? lang : 'en');
  const title = `${dict.aboutPage.title} | XINKE`;
  const description = dict.aboutPage.subtitle;
  const path = '/about';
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

export default async function AboutPage({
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
        title={dict.aboutPage.title}
        subtitle={dict.aboutPage.subtitle}
        homeLabel={dict.nav.home}
      />

      {/* Intro */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div>
            <Reveal>
              <h2 className="font-display text-3xl leading-tight font-semibold text-pine uppercase sm:text-4xl">
                {dict.about.heading}
              </h2>
            </Reveal>
            {dict.about.paragraphs.map((p) => (
              <Reveal key={p.slice(0, 24)}>
                <p className="mt-5 leading-relaxed text-ink/70">{p}</p>
              </Reveal>
            ))}
            <Reveal>
              <div className="mt-8 grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
                {dict.about.stats.map((stat) => (
                  <div key={stat.label} className="bg-white px-4 py-5">
                    <p className="font-display text-3xl font-bold text-amber-dark">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs leading-snug text-ink/60">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
          <Reveal delay={120}>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="/about-factory.jpg"
                alt={dict.aboutPage.manufacturingTitle}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Manufacturing & mission */}
      <section className="bg-sand py-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal>
            <div className="h-full border-t-2 border-amber bg-white p-8">
              <span className="flex size-12 items-center justify-center bg-pine text-white clip-corner">
                <Factory className="size-6" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold text-pine uppercase">
                {dict.aboutPage.manufacturingTitle}
              </h2>
              <p className="mt-3 leading-relaxed text-ink/70">
                {dict.aboutPage.manufacturingText}
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full border-t-2 border-amber bg-white p-6 sm:p-8">
              <span className="flex size-12 items-center justify-center bg-pine text-white clip-corner">
                <Target className="size-6" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold text-pine uppercase">
                {dict.aboutPage.missionTitle}
              </h2>
              <p className="mt-3 leading-relaxed text-ink/70">
                {dict.aboutPage.missionText}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-center font-display text-3xl font-semibold text-pine uppercase sm:text-4xl">
              {dict.aboutPage.historyTitle}
            </h2>
          </Reveal>
          <ol className="relative mt-12 space-y-8 border-l-2 border-line pl-8 sm:pl-10">
            {dict.aboutPage.history.map((milestone, i) => (
              <Reveal key={milestone.year} delay={i * 80}>
                <li className="relative">
                  <span className="absolute top-1 -left-[41px] flex size-5 items-center justify-center bg-amber clip-corner sm:-left-11" />
                  <p className="font-display text-2xl font-bold text-amber-dark">
                    {milestone.year}
                  </p>
                  <p className="mt-1 leading-relaxed text-ink/70">
                    {milestone.text}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
