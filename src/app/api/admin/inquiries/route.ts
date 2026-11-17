import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('inquiries')
    .select('id, name, email, phone, country, message, is_read, created_at')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) return NextResponse.json({ error: `查询失败: ${error.message}` }, { status: 500 });
  return NextResponse.json({ inquiries: data ?? [] });
}
