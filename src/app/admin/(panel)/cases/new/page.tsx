import { ArticleForm } from '@/components/admin/article-form';
import { emptyArticleInitial } from '@/components/admin/form-initials';

export const dynamic = 'force-dynamic';

export default function NewCasePage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-pine uppercase">新增案例</h1>
      <p className="mt-1 mb-6 text-sm text-ink/60">创建后将立即出现在前台案例研究列表。</p>
      <ArticleForm mode="create" kind="case" initial={emptyArticleInitial()} />
    </div>
  );
}
