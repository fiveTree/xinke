import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { parseArticleBody } from '@/lib/article-validation';
import { invalidateArticlesCache } from '@/lib/articles-store';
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
  const parsed = parseArticleBody(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_articles')
    .update({ ...parsed.value, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) {
    const msg = error.message.includes('duplicate') ? '该类型下 slug 已被其他文章使用' : `更新失败: ${error.message}`;
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  if (!data) return NextResponse.json({ error: '文章不存在' }, { status: 404 });
  invalidateArticlesCache();
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  const { id } = await ctx.params;
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_articles')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) return NextResponse.json({ error: `删除失败: ${error.message}` }, { status: 500 });
  if (!data) return NextResponse.json({ error: '文章不存在' }, { status: 404 });
  invalidateArticlesCache();
  return NextResponse.json({ success: true });
}
