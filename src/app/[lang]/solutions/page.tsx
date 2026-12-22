import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { absUrl, localizedUrls } from '@/lib/site-url';
import { PageHero } from '@/components/page-hero';
import { SectionHeading } from '@/components/section-heading';
import { Reveal } from '@/components/reveal';


export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = getDictionary(isLocale(lang) ? lang : 'en');
  const title = `${dict.solutions.listHeading} | XINKE`;
  const description = dict.solutions.listDescription;
  const path = '/solutions';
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

export default async function SolutionsPage({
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
        title={dict.solutionsPage.title}
        subtitle={dict.solutionsPage.subtitle}
        homeLabel={dict.nav.home}
      />

      {/* Process chain */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.solutions.eyebrow}
            heading={dict.solutions.process.heading}
            description={dict.solutions.process.description}
          />
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dict.solutions.process.steps.map((step, i) => (
              <Reveal key={step.name} delay={(i % 3) * 100}>
                <li className="group relative h-full border border-line bg-white p-6 transition-colors hover:border-amber">
                  <span className="font-display text-5xl leading-none font-bold text-sand transition-colors group-hover:text-amber/40">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-pine uppercase">
                    {step.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">
                    {step.description}
                  </p>
                  <span className="absolute top-0 left-0 h-0.5 w-10 bg-amber" />
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Solution categories */}
      <section className="bg-sand py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.solutions.eyebrow}
            heading={dict.solutions.listHeading}
            description={dict.solutions.listDescription}
          />
          <div className="grid gap-6 lg:grid-cols-2">
            {(['animal-feed', 'biomass'] as const).map((catId, i) => {
              const cat = dict.solutions.categories[catId];
              return (
                <Reveal key={catId} delay={i * 120}>
                  <Link
                    href={`/${lang}/solutions/list#${catId}`}
                    className="group relative block aspect-[4/3] overflow-hidden border border-line bg-white shadow-sm sm:aspect-[16/10]"
                  >
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
                      <h3 className="font-display text-2xl font-semibold text-white uppercase sm:text-3xl">
                        {cat.name}
                      </h3>
                      <p className="mt-2 hidden max-w-md text-sm leading-relaxed text-white/75 sm:block">
                        {cat.desc}
                      </p>
                      <div className="mt-3 flex max-w-md flex-wrap gap-1.5 sm:mt-4">
                        {cat.tags.map((tag) => (
                          <span
                            key={tag}
                            className="border border-white/30 bg-white/10 px-2.5 py-1 text-xs font-medium text-white/85 backdrop-blur-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span className="mt-4 inline-flex items-center gap-2 bg-amber px-5 py-2.5 font-display text-xs font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner group-hover:bg-amber-dark sm:mt-5">
                        {dict.solutions.viewSolutions}
                        <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
          <Reveal className="mt-10 text-center">
            <Link
              href={`/${lang}/contact`}
              className="inline-flex h-12 items-center gap-2 bg-amber px-8 font-display text-sm font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner hover:bg-amber-dark"
            >
              {dict.contactPage.formTitle}
              <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
