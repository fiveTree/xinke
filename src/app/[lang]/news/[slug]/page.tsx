import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary } from '@/i18n';
import { isLocale, type Locale } from '@/i18n/config';
import { getArticleBySlug } from '@/lib/articles-store';
import { absUrl, localizedUrls } from '@/lib/site-url';
import { ArticleDetail } from '@/components/article-detail';

export const dynamic = 'force-dynamic';

function clampText(text: string, max = 160): string {
  const t = text.trim().replace(/\s+/g, ' ');
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const article = await getArticleBySlug(lang, 'news', slug);
  if (!article) notFound();
  const title = `${article.title} | XINKE`;
  const description = clampText(article.excerpt || article.title);
  return {
    title,
    description,
    keywords: dict.seo.keywords,
    alternates: {
      canonical: absUrl(`/${lang}/news/${article.slug}`),
      languages: localizedUrls(`/news/${article.slug}`),
    },
    openGraph: {
      type: 'article',
      title,
      description,
      publishedTime: article.date || undefined,
      images: [{ url: absUrl(article.image), alt: article.title }],
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ lang: Locale; slug: string }>;
}) {
  const { lang, slug } = await params;
  const [dict, article] = await Promise.all([
    getDictionary(lang),
    getArticleBySlug(lang, 'news', slug),
  ]);
  if (!article) notFound();

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: dict.nav.home, item: absUrl(`/${lang}`) },
      { '@type': 'ListItem', position: 2, name: dict.nav.news, item: absUrl(`/${lang}/news`) },
      { '@type': 'ListItem', position: 3, name: article.title },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <ArticleDetail
        lang={lang}
        base="news"
        article={article}
        homeLabel={dict.nav.home}
        listLabel={dict.nav.news}
        backToList={dict.articlePage.backToList}
        ctaLabel={dict.articlePage.ctaLabel}
        contactLabel={dict.nav.contact}
      />
    </>
  );
}