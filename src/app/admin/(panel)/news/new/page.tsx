import { ArticleForm } from '@/components/admin/article-form';
import { emptyArticleInitial } from '@/components/admin/form-initials';

export const dynamic = 'force-dynamic';

export default function NewNewsPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-pine uppercase">新增新闻</h1>
      <p className="mt-1 mb-6 text-sm text-ink/60">创建后将立即出现在前台新闻列表。</p>
      <ArticleForm mode="create" kind="news" initial={emptyArticleInitial()} />
    </div>
  );
}
