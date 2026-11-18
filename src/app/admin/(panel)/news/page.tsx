import { getAllArticleRows } from '@/lib/articles-store';
import { ArticleList } from '@/components/admin/article-list';

export const dynamic = 'force-dynamic';

export default async function AdminNewsPage() {
  const rows = ((await getAllArticleRows()) ?? []).filter((r) => r.kind === 'news');

  return (
    <ArticleList
      rows={rows}
      title="新闻管理"
      description={`共 ${rows.length} 条新闻，增删改后前台实时生效，支持英 / 中 / 西 / 俄四语内容。`}
      basePath="/admin/news"
      newLabel="新增新闻"
    />
  );
}
