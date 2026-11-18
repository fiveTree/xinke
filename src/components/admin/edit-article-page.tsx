import { notFound } from 'next/navigation';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import {
  ArticleForm,
  type ArticleFormInitial,
  type ArticleLocaleFormState,
} from '@/components/admin/article-form';
import type { ArticleKind } from '@/lib/article-validation';

export const dynamic = 'force-dynamic';

interface ArticleRow {
  id: string;
  slug: string;
  kind: string;
  image: string;
  date: string;
  sort_order: number;
  content: Record<string, { title?: string; category?: string; excerpt?: string; body?: string }>;
}

function toFormState(row: ArticleRow): ArticleFormInitial {
  const pick = (locale: string): ArticleLocaleFormState => {
    const c = row.content?.[locale] ?? {};
    return {
      title: c.title ?? '',
      category: c.category ?? '',
      excerpt: c.excerpt ?? '',
      body: c.body ?? '',
    };
  };
  return {
    slug: row.slug,
    image: row.image,
    date: row.date,
    sort_order: row.sort_order,
    content: { zh: pick('zh'), en: pick('en'), es: pick('es'), ru: pick('ru') },
  };
}

export default async function EditArticlePage({
  searchParams,
  kind,
  heading,
}: {
  searchParams: Promise<{ id?: string }>;
  kind: ArticleKind;
  heading: string;
}) {
  const { id } = await searchParams;
  if (!id) notFound();

  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_articles')
    .select('id, slug, kind, image, date, sort_order, content')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`查询文章失败: ${error.message}`);
  if (!data || data.kind !== kind) notFound();

  const row = data as ArticleRow;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-pine uppercase">{heading}</h1>
      <p className="mt-1 mb-6 text-sm text-ink/60">
        {row.content?.zh?.title || row.content?.en?.title || row.slug}
      </p>
      <ArticleForm mode="edit" kind={kind} articleId={row.id} initial={toFormState(row)} />
    </div>
  );
}
