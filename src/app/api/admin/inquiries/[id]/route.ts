import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { getSupabaseClient } from '@/storage/database/supabase-client';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, ctx: Ctx) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 });
  }
  const { is_read } = (body ?? {}) as Record<string, unknown>;
  if (typeof is_read !== 'boolean') {
    return NextResponse.json({ error: 'is_read 必须是布尔值' }, { status: 400 });
  }
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('inquiries')
    .update({ is_read })
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) return NextResponse.json({ error: `更新失败: ${error.message}` }, { status: 500 });
  if (!data) return NextResponse.json({ error: '询盘不存在' }, { status: 404 });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  const { id } = await ctx.params;
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('inquiries')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) return NextResponse.json({ error: `删除失败: ${error.message}` }, { status: 500 });
  if (!data) return NextResponse.json({ error: '询盘不存在' }, { status: 404 });
  return NextResponse.json({ success: true });
}
