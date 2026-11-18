import Link from 'next/link';
import { Plus } from 'lucide-react';
import type { AdminArticleRow } from '@/lib/articles-store';
import { DeleteArticleButton } from './delete-article-button';

interface ArticleListProps {
  rows: AdminArticleRow[];
  title: string;
  description: string;
  basePath: string; // /admin/news 或 /admin/cases
  newLabel: string;
}

/** 新闻 / 案例共用的后台列表（服务端组件） */
export function ArticleList({ rows, title, description, basePath, newLabel }: ArticleListProps) {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-pine uppercase">{title}</h1>
          <p className="mt-1 text-sm text-ink/60">{description}</p>
        </div>
        <Link
          href={`${basePath}/new`}
          className="inline-flex items-center gap-2 bg-pine px-5 py-2.5 font-display text-xs font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-pine-deep"
        >
          <Plus className="size-4" />
          {newLabel}
        </Link>
      </div>

      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-paper text-xs tracking-wider text-ink/60 uppercase">
              <th className="px-4 py-3 font-semibold">图片</th>
              <th className="px-4 py-3 font-semibold">标题</th>
              <th className="px-4 py-3 font-semibold">Slug</th>
              <th className="px-4 py-3 font-semibold">日期</th>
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
                      className="h-10 w-14 border border-line bg-white object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-14 items-center justify-center border border-line bg-paper text-[10px] text-ink/40">
                      无图
                    </span>
                  )}
                </td>
                <td className="max-w-[280px] px-4 py-3 font-medium text-ink">
                  <span className="line-clamp-2">{row.content.zh?.title || row.content.en?.title || row.slug}</span>
                </td>
                <td className="px-4 py-3 text-ink/60">{row.slug}</td>
                <td className="px-4 py-3 text-ink/60">{row.date || '—'}</td>
                <td className="px-4 py-3 text-ink/60">{row.sort_order}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`${basePath}/edit?id=${row.id}`}
                      className="text-xs font-semibold text-pine hover:underline"
                    >
                      编辑
                    </Link>
                    <DeleteArticleButton
                      id={row.id}
                      name={row.content.zh?.title || row.content.en?.title || row.slug}
                    />
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-ink/50">
                  暂无可显示的内容（数据库不可用时会自动回退字典数据，请稍候刷新）
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
