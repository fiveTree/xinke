import { getSupabaseClient } from '@/storage/database/supabase-client';
import { InquiryTable, type InquiryRow } from '@/components/admin/inquiry-table';

export const dynamic = 'force-dynamic';

export default async function AdminInquiriesPage() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('inquiries')
    .select('id, name, email, phone, country, message, is_read, created_at')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw new Error(`查询询盘失败: ${error.message}`);
  const inquiries = (data ?? []) as InquiryRow[];
  const unread = inquiries.filter((i) => !i.is_read).length;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ocean uppercase">询盘管理</h1>
      <p className="mt-1 text-sm text-ink/60">
        共 {inquiries.length} 条询盘，{unread} 条未读。
      </p>
      <div className="mt-6">
        <InquiryTable inquiries={inquiries} />
      </div>
    </div>
  );
}
