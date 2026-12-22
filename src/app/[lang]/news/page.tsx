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
  const title = `${dict.newsPage.title} | XINKE`;
  const description = dict.newsPage.subtitle;
  const path = '/news';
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

export default async function NewsPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const articles = await getArticlesByKind(lang, 'news');

  return (
    <>
      <PageHero
        lang={lang}
        title={dict.newsPage.title}
        subtitle={dict.newsPage.subtitle}
        homeLabel={dict.nav.home}
      />
      <section className="bg-paper py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.news.eyebrow}
            heading={dict.news.heading}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, i) => (
              <ArticleCard
                key={article.slug}
                lang={lang}
                base="news"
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
