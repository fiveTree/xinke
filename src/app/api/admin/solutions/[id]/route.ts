import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { parseSolutionBody } from '@/lib/solution-validation';
import { invalidateSolutionsCache } from '@/lib/solutions-store';
import { getSupabaseClient } from '@/storage/database/supabase-client';

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, ctx: Ctx) {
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
  const parsed = parseSolutionBody(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_solutions')
    .update({ ...parsed.value, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) {
    const msg = error.message.includes('duplicate') ? '该 slug 已被其他方案使用' : `更新失败: ${error.message}`;
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  if (!data) return NextResponse.json({ error: '方案不存在' }, { status: 404 });
  invalidateSolutionsCache();
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  const { id } = await ctx.params;
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_solutions')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) return NextResponse.json({ error: `删除失败: ${error.message}` }, { status: 500 });
  if (!data) return NextResponse.json({ error: '方案不存在' }, { status: 404 });
  invalidateSolutionsCache();
  return NextResponse.json({ success: true });
}
