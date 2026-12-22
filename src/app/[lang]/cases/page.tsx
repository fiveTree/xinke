import { getDictionary } from '@/i18n';
import { absUrl, localizedUrls } from '@/lib/site-url';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getArticlesByKind } from '@/lib/articles-store';
import { PageHero } from '@/components/page-hero';
import { SectionHeading } from '@/components/section-heading';
import { ArticleCard } from '@/components/article-card';

export const dynamic = 'force-dynamic';


export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = getDictionary(isLocale(lang) ? lang : 'en');
  const title = `${dict.casesPage.title} | XINKE`;
  const description = dict.casesPage.subtitle;
  const path = '/cases';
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

export default async function CasesPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const articles = await getArticlesByKind(lang, 'case');

  return (
    <>
      <PageHero
        lang={lang}
        title={dict.casesPage.title}
        subtitle={dict.casesPage.subtitle}
        homeLabel={dict.nav.home}
      />
      <section className="bg-paper py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.nav.cases}
            heading={dict.casesPage.title}
            description={dict.casesPage.subtitle}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, i) => (
              <ArticleCard
                key={article.slug}
                lang={lang}
                base="cases"
                article={article}
                readMore={dict.news.readMore}
                delay={i * 80}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
