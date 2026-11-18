import { getAllArticleRows } from '@/lib/articles-store';
import { ArticleList } from '@/components/admin/article-list';

export const dynamic = 'force-dynamic';

export default async function AdminCasesPage() {
  const rows = ((await getAllArticleRows()) ?? []).filter((r) => r.kind === 'case');

  return (
    <ArticleList
      rows={rows}
      title="案例研究管理"
      description={`共 ${rows.length} 条案例，增删改后前台实时生效，支持英 / 中 / 西 / 俄四语内容。`}
      basePath="/admin/cases"
      newLabel="新增案例"
    />
  );
}
