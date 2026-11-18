import { notFound } from 'next/navigation';
import { getDictionary } from '@/i18n';
import type { Locale } from '@/i18n/config';
import { getArticleBySlug } from '@/lib/articles-store';
import { ArticleDetail } from '@/components/article-detail';

export const dynamic = 'force-dynamic';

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

  return (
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
  );
}
