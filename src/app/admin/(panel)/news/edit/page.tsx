import EditArticlePage from '@/components/admin/edit-article-page';

export const dynamic = 'force-dynamic';

export default function EditNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  return <EditArticlePage searchParams={searchParams} kind="news" heading="编辑新闻" />;
}
