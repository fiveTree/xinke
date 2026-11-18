import EditArticlePage from '@/components/admin/edit-article-page';

export const dynamic = 'force-dynamic';

export default function EditCasePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  return <EditArticlePage searchParams={searchParams} kind="case" heading="编辑案例" />;
}
