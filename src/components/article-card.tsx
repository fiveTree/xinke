import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Calendar } from 'lucide-react';
import { Reveal } from '@/components/reveal';
import type { ArticleItem } from '@/lib/articles-store';

interface ArticleCardProps {
  lang: string;
  base: 'news' | 'cases';
  article: ArticleItem;
  readMore: string;
  delay?: number;
}

/** 新闻 / 案例通用的前台卡片 */
export function ArticleCard({ lang, base, article, readMore, delay = 0 }: ArticleCardProps) {
  return (
    <Reveal delay={delay}>
      <article className="group h-full border border-line bg-white transition-shadow hover:shadow-md">
        <Link
          href={`/${lang}/${base}/${article.slug}`}
          className="relative block aspect-[16/10] overflow-hidden bg-sand"
        >
          <Image
            src={article.image}
            alt={article.title}
            fill
            loading="lazy"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>
        <div className="p-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink/55">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5 text-amber-dark" />
              {article.date}
            </span>
            {article.category && (
              <span className="bg-sand px-2 py-0.5 font-medium text-pine">{article.category}</span>
            )}
          </div>
          <h3 className="mt-3 line-clamp-2 font-display text-lg leading-snug font-semibold text-ink transition-colors group-hover:text-pine">
            {article.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/60">{article.excerpt}</p>
          <Link
            href={`/${lang}/${base}/${article.slug}`}
            className="mt-4 inline-flex items-center gap-1.5 font-display text-xs font-semibold tracking-widest text-amber-dark uppercase transition-colors hover:text-pine"
          >
            {readMore}
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </article>
    </Reveal>
  );
}
