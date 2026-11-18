import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getAllSolutionRows } from '@/lib/solutions-store';
import { DeleteSolutionButton } from '@/components/admin/delete-solution-button';

export const dynamic = 'force-dynamic';

const CATEGORY_LABELS: Record<string, string> = {
  'animal-feed': '动物饲料方案',
  biomass: '生物质与固废方案',
};

export default async function AdminSolutionsPage() {
  const rows = (await getAllSolutionRows()) ?? [];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-pine uppercase">解决方案管理</h1>
          <p className="mt-1 text-sm text-ink/60">
            共 {rows.length} 条方案，增删改后前台实时生效，支持英 / 中 / 西 / 俄四语内容。
          </p>
        </div>
        <Link
          href="/admin/solutions/new"
          className="inline-flex items-center gap-2 bg-pine px-5 py-2.5 font-display text-xs font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-pine-deep"
        >
          <Plus className="size-4" />
          新增方案
        </Link>
      </div>

      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-paper text-xs tracking-wider text-ink/60 uppercase">
              <th className="px-4 py-3 font-semibold">图片</th>
              <th className="px-4 py-3 font-semibold">方案名称</th>
              <th className="px-4 py-3 font-semibold">Slug</th>
              <th className="px-4 py-3 font-semibold">分类</th>
              <th className="px-4 py-3 font-semibold">排序</th>
              <th className="px-4 py-3 font-semibold">操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line/60 last:border-0 hover:bg-paper/60">
                <td className="px-4 py-3">
                  {row.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={row.image}
                      alt=""
                      loading="lazy"
                      className="h-10 w-10 border border-line bg-white object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center border border-line bg-paper text-[10px] text-ink/40">
                      无图
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-ink">
                  {row.content.zh?.name || row.content.en?.name || row.slug}
                </td>
                <td className="px-4 py-3 text-ink/60">{row.slug}</td>
                <td className="px-4 py-3">
                  <span className="bg-sand px-2 py-0.5 text-xs font-medium text-pine">
                    {CATEGORY_LABELS[row.category_id] ?? row.category_id}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink/60">{row.sort_order}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/solutions/edit?id=${row.id}`}
                      className="text-xs font-semibold text-pine hover:underline"
                    >
                      编辑
                    </Link>
                    <DeleteSolutionButton
                      id={row.id}
                      name={row.content.zh?.name || row.content.en?.name || row.slug}
                    />
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-ink/50">
                  暂无可显示的方案（数据库不可用时会自动回退字典数据，请稍候刷新）
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
