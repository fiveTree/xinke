import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { getDictionary } from '@/i18n';
import { DeleteProductButton } from '@/components/admin/delete-product-button';

export const dynamic = 'force-dynamic';

interface ProductRow {
  id: string;
  slug: string;
  category_id: string;
  image: string;
  sort_order: number;
  content: { zh?: { name?: string }; en?: { name?: string } };
  updated_at: string;
}

const CATEGORY_ORDER = [
  'feed-pellet-machines',
  'feed-line-equipment',
  'biomass-pellet-machines',
  'biomass-line-equipment',
];

export default async function AdminProductsPage() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_products')
    .select('id, slug, category_id, image, sort_order, content, updated_at')
    .order('sort_order', { ascending: true })
    .limit(500);
  if (error) throw new Error(`查询产品失败: ${error.message}`);
  const products = (data ?? []) as ProductRow[];

  const zh = getDictionary('zh');
  const categoryNames = new Map(zh.products.categories.map((c) => [c.id, c.name]));

  const grouped = CATEGORY_ORDER.map((catId) => ({
    id: catId,
    name: categoryNames.get(catId) ?? catId,
    items: products.filter((p) => p.category_id === catId),
  }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-pine uppercase">产品管理</h1>
          <p className="mt-1 text-sm text-ink/60">
            共 {products.length} 个产品，修改后前台实时生效。
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex h-10 items-center gap-2 bg-pine px-5 font-display text-xs font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-pine-deep"
        >
          <Plus className="size-4" />
          新增产品
        </Link>
      </div>

      <div className="mt-6 space-y-8">
        {grouped.map((group) => (
          <section key={group.id}>
            <h2 className="border-l-4 border-amber pl-3 font-display text-base font-semibold text-pine uppercase">
              {group.name}
              <span className="ml-2 text-xs font-normal text-ink/40">({group.items.length})</span>
            </h2>
            {group.items.length === 0 ? (
              <p className="mt-3 bg-white px-5 py-6 text-center text-sm text-ink/40">该分类暂无产品</p>
            ) : (
              <div className="mt-3 overflow-x-auto bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-xs tracking-wider text-ink/50 uppercase">
                      <th className="px-4 py-3 font-semibold">图片</th>
                      <th className="px-4 py-3 font-semibold">产品名称</th>
                      <th className="px-4 py-3 font-semibold">Slug</th>
                      <th className="px-4 py-3 font-semibold">排序</th>
                      <th className="px-4 py-3 font-semibold">更新时间</th>
                      <th className="px-4 py-3 text-right font-semibold">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {group.items.map((p) => (
                      <tr key={p.id} className="transition-colors hover:bg-paper/60">
                        <td className="px-4 py-3">
                          {p.image ? (
                            <img
                              src={p.image}
                              alt={p.content.zh?.name || p.content.en?.name || p.slug}
                              className="h-10 w-10 bg-white object-contain"
                              loading="lazy"
                            />
                          ) : (
                            <span className="flex h-10 w-10 items-center justify-center bg-paper text-[10px] text-ink/40">
                              无图
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-ink">
                          {p.content.zh?.name || p.content.en?.name || p.slug}
                        </td>
                        <td className="px-4 py-3 text-ink/60">{p.slug}</td>
                        <td className="px-4 py-3 text-ink/60">{p.sort_order}</td>
                        <td className="px-4 py-3 text-xs text-ink/50">
                          {new Date(p.updated_at).toLocaleString('zh-CN', { hour12: false })}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-3">
                            <Link
                              href={`/admin/products/edit?id=${p.id}`}
                              className="text-xs font-semibold text-pine hover:underline"
                            >
                              编辑
                            </Link>
                            <DeleteProductButton
                              id={p.id}
                              name={p.content.zh?.name || p.content.en?.name || p.slug}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
