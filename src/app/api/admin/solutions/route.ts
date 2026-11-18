import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { parseSolutionBody } from '@/lib/solution-validation';
import { invalidateSolutionsCache } from '@/lib/solutions-store';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_solutions')
    .select('id, slug, category_id, image, sort_order, content, updated_at')
    .order('sort_order', { ascending: true })
    .limit(500);
  if (error) return NextResponse.json({ error: `查询失败: ${error.message}` }, { status: 500 });
  return NextResponse.json({ solutions: data ?? [] });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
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
    .insert(parsed.value)
    .select('id, slug, category_id, image, sort_order, content')
    .maybeSingle();
  if (error) {
    const msg = error.message.includes('duplicate') ? '该 slug 已存在，请更换' : `创建失败: ${error.message}`;
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  invalidateSolutionsCache();
  return NextResponse.json({ success: true, solution: data });
}
