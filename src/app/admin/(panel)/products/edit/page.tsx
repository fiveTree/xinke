import { notFound } from 'next/navigation';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import {
  ProductForm,
  type LocaleFormState,
  type ProductFormInitial,
} from '@/components/admin/product-form';

export const dynamic = 'force-dynamic';

interface ProductRow {
  id: string;
  slug: string;
  category_id: string;
  image: string;
  sort_order: number;
  content: Record<string, { name?: string; power?: string; output?: string; desc?: string; features?: string[] }>;
}

function toFormState(row: ProductRow): ProductFormInitial {
  const pick = (locale: string): LocaleFormState => {
    const c = row.content?.[locale] ?? {};
    return {
      name: c.name ?? '',
      power: c.power ?? '',
      output: c.output ?? '',
      desc: c.desc ?? '',
      features: Array.isArray(c.features) ? c.features.join('\n') : '',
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

export default async function EditProductPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  if (!id) notFound();

  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_products')
    .select('id, slug, category_id, image, sort_order, content')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`查询产品失败: ${error.message}`);
  if (!data) notFound();

  const row = data as ProductRow;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-pine uppercase">编辑产品</h1>
      <p className="mt-1 mb-6 text-sm text-ink/60">
        {row.content?.zh?.name || row.content?.en?.name || row.slug}
      </p>
      <ProductForm mode="edit" productId={row.id} initial={toFormState(row)} />
    </div>
  );
}
