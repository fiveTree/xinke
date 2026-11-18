import { notFound } from 'next/navigation';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import {
  SolutionForm,
  type SolutionFormInitial,
  type SolutionLocaleFormState,
} from '@/components/admin/solution-form';

export const dynamic = 'force-dynamic';

interface SolutionRow {
  id: string;
  slug: string;
  category_id: string;
  image: string;
  sort_order: number;
  content: Record<string, { name?: string; scenario?: string; body?: string }>;
}

function toFormState(row: SolutionRow): SolutionFormInitial {
  const pick = (locale: string): SolutionLocaleFormState => {
    const c = row.content?.[locale] ?? {};
    return {
      name: c.name ?? '',
      scenario: c.scenario ?? '',
      body: c.body ?? '',
    };
  };
  return {
    slug: row.slug,
    category_id: row.category_id,
    image: row.image,
    sort_order: row.sort_order,
    content: { zh: pick('zh'), en: pick('en'), es: pick('es'), ru: pick('ru') },
  };
}

export default async function EditSolutionPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  if (!id) notFound();

  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_solutions')
    .select('id, slug, category_id, image, sort_order, content')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`查询方案失败: ${error.message}`);
  if (!data) notFound();

  const row = data as SolutionRow;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-pine uppercase">编辑方案</h1>
      <p className="mt-1 mb-6 text-sm text-ink/60">
        {row.content?.zh?.name || row.content?.en?.name || row.slug}
      </p>
      <SolutionForm mode="edit" solutionId={row.id} initial={toFormState(row)} />
    </div>
  );
}
