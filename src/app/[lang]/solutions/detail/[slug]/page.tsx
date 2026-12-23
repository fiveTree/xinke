import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, MessageSquareQuote } from 'lucide-react';
import { notFound } from 'next/navigation';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import {
  getSolutionBySlug,
  type SolutionCategoryId,
} from '@/lib/solutions-store';
import { absUrl, localizedUrls } from '@/lib/site-url';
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
  const dict = getDictionary(lang);
  const solution = await getSolutionBySlug(lang, slug);
  if (!solution) notFound();
  const category =
    dict.solutions.categories[solution.category_id as SolutionCategoryId];
  const title = `${solution.name} – ${category.name} | XINKE`;
  const description = clampText(solution.scenario);
  return {
    title,
    description,
    keywords: dict.seo.keywords,
    alternates: {
      canonical: absUrl(`/${lang}/solutions/detail/${solution.slug}`),
      languages: localizedUrls(`/solutions/detail/${solution.slug}`),
    },
    openGraph: {
      type: 'website',
      title,
      description,
      images: [{ url: absUrl(solution.image), alt: solution.name }],
    },
  };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const solution = await getSolutionBySlug(lang, slug);
  if (!solution) notFound();
  const category =
    dict.solutions.categories[solution.category_id as SolutionCategoryId];

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: dict.nav.home, item: absUrl(`/${lang}`) },
      { '@type': 'ListItem', position: 2, name: dict.nav.solutions, item: absUrl(`/${lang}/solutions`) },
      { '@type': 'ListItem', position: 3, name: dict.solutions.listHeading, item: absUrl(`/${lang}/solutions/list`) },
      { '@type': 'ListItem', position: 4, name: solution.name },
    ],
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: dict.seo.solutionFaqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <>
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
        title={solution.name}
        subtitle={category.name}
        homeLabel={dict.nav.home}
      />

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <Link
              href={`/${lang}/solutions/list#${solution.category_id}`}
              className="inline-flex items-center gap-1.5 font-display text-xs font-semibold tracking-widest text-ink/50 uppercase transition-colors hover:text-amber-dark"
            >
              <ArrowLeft className="size-3.5" />
              {dict.solutions.backToList}
            </Link>
          </Reveal>

          <Reveal delay={80}>
            <div className="relative mt-6 aspect-[16/9] overflow-hidden border border-line bg-white">
              <Image
                src={solution.image}
                alt={solution.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={140}>
            <div className="mt-8 border-l-2 border-amber bg-sand p-6">
              <p className="font-display text-xs font-semibold tracking-[0.25em] text-amber-dark uppercase">
                {dict.solutions.scenarioLabel}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink/75 sm:text-base">
                {solution.scenario}
              </p>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div
              className="mt-8 [&_a]:text-amber-dark [&_a]:underline [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-pine [&_h2]:uppercase [&_h3]:mt-7 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-pine [&_h3]:uppercase [&_li]:mt-2 [&_li]:leading-relaxed [&_li]:text-ink/75 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_p]:leading-relaxed [&_p]:text-ink/75 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6"
              dangerouslySetInnerHTML={{ __html: solution.body }}
            />
          </Reveal>

          <Reveal delay={260}>
            <div className="mt-12 flex flex-col items-start justify-between gap-5 bg-pine-deep p-7 sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center bg-amber/15 text-amber">
                  <MessageSquareQuote className="size-5" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold text-white uppercase">
                    {solution.name}
                  </p>
                  <p className="mt-1 text-sm text-white/65">
                    {category.name} · XINKE
                  </p>
                </div>
              </div>
              <Link
                href={`/${lang}/contact?product=${encodeURIComponent(solution.name)}`}
                className="inline-flex h-11 shrink-0 items-center gap-2 bg-amber px-6 font-display text-sm font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner hover:bg-amber-dark"
              >
                {dict.solutions.detailCta}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </Reveal>

          {/* FAQ 下沉 */}
          <section className="mt-16" id="faq">
            <Reveal>
              <h2 className="font-display text-2xl font-semibold text-pine uppercase sm:text-3xl">
                {dict.seo.solutionFaqTitle}
              </h2>
            </Reveal>
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              {dict.seo.solutionFaqs.map((item, i) => (
                <Reveal key={i} delay={i * 60}>
                  <div className="h-full border border-line bg-white p-6">
                    <h3 className="font-display text-lg leading-snug font-semibold text-pine">
                      {item.q}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink/60">
                      {item.a}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={120}>
              <p className="mt-8 text-sm text-ink/60">
                {dict.seo.faqCta}{' '}
                <Link
                  href={`/${lang}/contact?product=${encodeURIComponent(solution.name)}`}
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
