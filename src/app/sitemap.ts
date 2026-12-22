import type { MetadataRoute } from 'next';
import { locales, type Locale } from '@/i18n/config';
import { getCategories } from '@/lib/products-store';
import { getAllSolutionRows } from '@/lib/solutions-store';
import { getAllArticleRows } from '@/lib/articles-store';
import { getSiteOrigin } from '@/lib/site-url';

const STATIC_PATHS = [
  '',
  '/products',
  '/solutions',
  '/solutions/list',
  '/about',
  '/news',
  '/cases',
  '/contact',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  const entries: MetadataRoute.Sitemap = [];

  for (const lang of locales) {
    for (const p of STATIC_PATHS) {
      entries.push({
        url: `${origin}/${lang}${p}`,
        lastModified: new Date(),
        changeFrequency: p ? 'weekly' : 'daily',
        priority: p === '' ? 1 : p === '/products' || p === '/solutions' ? 0.9 : 0.7,
      });
    }
  }

  // 产品详情（跨分类扁平查找，全语言同 slug）
  const categories = await getCategories('en');
  const productSlugs = categories.flatMap((c) => c.items.map((i) => i.slug));
  for (const lang of locales) {
    for (const slug of productSlugs) {
      entries.push({
        url: `${origin}/${lang}/products/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }
  }

  // 解决方案详情（DB 优先 + 字典兜底）
  const solutionRows = await getAllSolutionRows();
  const solutionSlugs = solutionRows?.map((r) => r.slug) ?? [];
  for (const lang of locales) {
    for (const slug of solutionSlugs) {
      entries.push({
        url: `${origin}/${lang}/solutions/detail/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }
  }

  // 新闻 / 案例研究详情
  const articleRows = (await getAllArticleRows()) ?? [];
  for (const lang of locales) {
    for (const row of articleRows) {
      const base = row.kind === 'case' ? 'cases' : 'news';
      entries.push({
        url: `${origin}/${lang}/${base}/${row.slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  }

  return entries;
}

export const dynamic = 'force-dynamic' as const;