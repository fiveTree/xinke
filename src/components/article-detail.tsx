import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Locale } from '@/i18n/config';
import type { ArticleItem } from '@/lib/articles-store';

interface ArticleDetailProps {
  lang: Locale;
  base: 'news' | 'cases';
  article: ArticleItem;
  homeLabel: string;
  listLabel: string;
  backToList: string;
  ctaLabel: string;
  contactLabel: string;
  /** 案例详情跳转联系页时携带标题作为意向内容 */
  withProductParam?: boolean;
}

/** 新闻 / 案例通用的前台详情渲染 */
export function ArticleDetail({
  lang,
  base,
  article,
  homeLabel,
  listLabel,
  backToList,
  ctaLabel,
  contactLabel,
  withProductParam = false,
}: ArticleDetailProps) {
  const listHref = `/${lang}/${base}`;
  const contactHref = withProductParam
    ? `/${lang}/contact?product=${encodeURIComponent(article.title)}`
    : `/${lang}/contact`;

  return (
    <>
      {/* 页头（面包屑 + 标题 + 元信息） */}
      <section className="relative overflow-hidden bg-pine py-12 lg:py-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 1px, transparent 12px)',
          }}
        />
        <div className="absolute inset-y-0 left-0 w-1.5 bg-amber" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium tracking-widest text-white/50 uppercase">
            <Link href={`/${lang}`} className="transition-colors hover:text-amber">
              {homeLabel}
            </Link>
            <ChevronRight className="size-3.5 shrink-0" />
            <Link href={listHref} className="transition-colors hover:text-amber">
              {listLabel}
            </Link>
            <ChevronRight className="size-3.5 shrink-0" />
            <span className="line-clamp-1 max-w-[16rem] text-amber sm:max-w-md">
              {article.title}
            </span>
          </nav>
          <h1 className="mt-4 max-w-3xl font-display text-3xl leading-tight font-semibold text-white sm:text-4xl">
            {article.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-white/70">
            {article.category && (
              <span className="bg-white/10 px-2.5 py-1 text-xs font-medium text-amber">
                {article.category}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-4 text-amber" />
              {article.date}
            </span>
          </div>
        </div>
      </section>

      {/* 正文 */}
      <section className="bg-paper py-12 lg:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href={listHref}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-pine transition-colors hover:text-amber-dark"
          >
            <ChevronLeft className="size-4" />
            {backToList}
          </Link>

          {article.image && (
            <div className="relative mt-6 aspect-[16/9] overflow-hidden border border-line bg-sand">
              <Image
                src={article.image}
                alt={article.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover"
              />
            </div>
          )}

          <div
            className="mt-8 text-base leading-relaxed text-ink/80 [&_a]:text-pine [&_a]:underline [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-pine [&_h3]:mt-8 [&_h3]:border-l-4 [&_h3]:border-amber [&_h3]:pl-3 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-pine [&_li]:my-1 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6"
            dangerouslySetInnerHTML={{ __html: article.body }}
          />

          {/* CTA */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border border-line bg-pine-deep p-6 sm:flex-row sm:items-center sm:p-6">
            <p className="font-display text-lg font-semibold text-white">{ctaLabel}</p>
            <Link
              href={contactHref}
              className="inline-flex h-11 shrink-0 items-center gap-2 bg-amber px-6 font-display text-xs font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner hover:bg-amber-dark"
            >
              {contactLabel}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
