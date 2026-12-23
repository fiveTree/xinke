import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, PackageSearch } from 'lucide-react';
import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { getCategories } from '@/lib/products-store';
import { getSolutionsByCategory } from '@/lib/solutions-store';
import { getArticlesByKind } from '@/lib/articles-store';
import { absUrl, localizedUrls } from '@/lib/site-url';
import { PageHero } from '@/components/page-hero';
import { SearchForm } from '@/components/search-form';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const title = `${dict.search.title} | XINKE`;
  const description = dict.meta.description;
  return {
    title,
    description,
    keywords: dict.seo.keywords,
    alternates: {
      canonical: absUrl(`/${lang}/search`),
      languages: localizedUrls('/search'),
    },
    robots: { index: false, follow: true },
    openGraph: {
      type: 'website',
      title,
      description,
      images: [{ url: absUrl('/og-cover.jpg') }],
    },
  };
}

interface SearchResult {
  products: {
    slug: string;
    name: string;
    desc: string;
    image: string;
    power: string;
    output: string;
    categoryId: string;
  }[];
  solutions: { slug: string; name: string; scenario: string; image: string; categoryId: string }[];
  articles: { slug: string; kind: string; title: string; excerpt: string; image: string }[];
}

function normalize(q: string): string {
  return q.trim().toLowerCase();
}

function matches(haystack: string, q: string): boolean {
  return haystack.toLowerCase().includes(q);
}

async function runSearch(lang: Locale, rawQuery: string): Promise<SearchResult> {
  const q = normalize(rawQuery);
  const result: SearchResult = { products: [], solutions: [], articles: [] };
  if (!q) return result;

  // 产品：按名称/描述/功率/产量匹配
  const categories = await getCategories(lang);
  for (const category of categories) {
    for (const item of category.items) {
      const hay = `${item.name} ${item.desc} ${item.power} ${item.output} ${category.name}`;
      if (matches(hay, q)) {
        result.products.push({
          slug: item.slug,
          name: item.name,
          desc: item.desc,
          image: item.image,
          power: item.power,
          output: item.output,
          categoryId: category.id,
        });
      }
    }
  }

  // 方案：按名称/适用场景匹配
  const solutionGroups = await getSolutionsByCategory(lang);
  for (const group of solutionGroups) {
    for (const item of group.items) {
      const hay = `${item.name} ${item.scenario}`;
      if (matches(hay, q)) {
        result.solutions.push({
          slug: item.slug,
          name: item.name,
          scenario: item.scenario,
          image: item.image,
          categoryId: group.categoryId,
        });
      }
    }
  }

  // 文章：按标题/分类/摘要匹配
  const news = await getArticlesByKind(lang, 'news');
  const cases = await getArticlesByKind(lang, 'case');
  for (const item of [...news, ...cases]) {
    const hay = `${item.title} ${item.category} ${item.excerpt}`;
    if (matches(hay, q)) {
      result.articles.push({
        slug: item.slug,
        kind: item.kind,
        title: item.title,
        excerpt: item.excerpt,
        image: item.image,
      });
    }
  }

  return result;
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const sp = await searchParams;
  const query = normalize(sp.q ?? '');
  const result = query ? await runSearch(lang, sp.q ?? '') : null;
  const total = result ? result.products.length + result.solutions.length + result.articles.length : 0;

  return (
    <>
      <PageHero
        lang={lang}
        title={dict.search.title}
        subtitle={dict.meta.description}
        homeLabel={dict.nav.home}
      />

      <section className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* 搜索框 */}
          <SearchForm
            lang={lang}
            label={dict.search.label}
            placeholder={dict.search.placeholder}
            button={dict.search.button}
            defaultValue={sp.q ?? ''}
          />

          {/* 结果区 */}
          <div className="mt-12">
            {!query && (
              <p className="text-center text-ink/60">{dict.search.noQuery}</p>
            )}

            {query && result && total === 0 && (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <PackageSearch className="size-12 text-ink/30" />
                <p className="text-lg text-ink/60">
                  {dict.search.noResults} “{sp.q}”
                </p>
                <Link
                  href={`/${lang}`}
                  className="font-display text-sm font-semibold tracking-widest text-amber-dark uppercase hover:text-pine"
                >
                  {dict.search.backHome}
                </Link>
              </div>
            )}

            {query && result && total > 0 && (
              <>
                <p className="mb-8 text-sm text-ink/60">
                  {dict.search.resultsFor} “{sp.q}”（{total}）
                </p>

                {/* 产品 */}
                {result.products.length > 0 && (
                  <section className="mt-10" id="search-products">
                    <h2 className="font-display text-2xl font-semibold text-pine uppercase">
                      {dict.search.sectionProducts}
                    </h2>
                    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {result.products.map((p) => (
                        <Link
                          key={p.slug}
                          href={`/${lang}/products/${p.slug}`}
                          className="group block border-t-2 border-amber bg-white transition-shadow hover:shadow-xl hover:shadow-pine/10"
                        >
                          <div className="relative aspect-[4/3] overflow-hidden bg-white">
                            <Image
                              src={p.image}
                              alt={p.name}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-contain p-3 transition-transform duration-700 group-hover:scale-105"
                            />
                          </div>
                          <div className="p-5">
                            <h3 className="font-display text-base leading-snug font-semibold text-pine uppercase transition-colors group-hover:text-amber-dark">
                              {p.name}
                            </h3>
                            {(p.power || p.output) && (
                              <p className="mt-2 text-xs font-semibold text-ink/50">
                                {[p.power, p.output].filter(Boolean).join(' · ')}
                              </p>
                            )}
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/60">
                              {p.desc}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                )}

                {/* 方案 */}
                {result.solutions.length > 0 && (
                  <section className="mt-12" id="search-solutions">
                    <h2 className="font-display text-2xl font-semibold text-pine uppercase">
                      {dict.search.sectionSolutions}
                    </h2>
                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                      {result.solutions.map((s) => (
                        <Link
                          key={s.slug}
                          href={`/${lang}/solutions/detail/${s.slug}`}
                          className="group flex items-center gap-5 border-t-2 border-amber bg-white p-4 transition-shadow hover:shadow-xl hover:shadow-pine/10"
                        >
                          <div className="relative size-24 shrink-0 overflow-hidden bg-white">
                            <Image
                              src={s.image}
                              alt={s.name}
                              fill
                              sizes="96px"
                              className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display text-base leading-snug font-semibold text-pine uppercase transition-colors group-hover:text-amber-dark">
                              {s.name}
                            </h3>
                            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink/60">
                              {s.scenario}
                            </p>
                          </div>
                          <ArrowRight className="ml-auto size-5 shrink-0 text-amber-dark transition-transform group-hover:translate-x-1" />
                        </Link>
                      ))}
                    </div>
                  </section>
                )}

                {/* 文章 */}
                {result.articles.length > 0 && (
                  <section className="mt-12" id="search-articles">
                    <h2 className="font-display text-2xl font-semibold text-pine uppercase">
                      {dict.search.sectionArticles}
                    </h2>
                    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {result.articles.map((a) => (
                        <Link
                          key={`${a.kind}-${a.slug}`}
                          href={`/${lang}/${a.kind === 'case' ? 'cases' : 'news'}/${a.slug}`}
                          className="group block border-t-2 border-amber bg-white p-5 transition-shadow hover:shadow-xl hover:shadow-pine/10"
                        >
                          <h3 className="font-display text-base leading-snug font-semibold text-pine uppercase transition-colors group-hover:text-amber-dark">
                            {a.title}
                          </h3>
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/60">
                            {a.excerpt}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}