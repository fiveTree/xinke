import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { parseArticleBody } from '@/lib/article-validation';
import { invalidateArticlesCache } from '@/lib/articles-store';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  const kind = request.nextUrl.searchParams.get('kind');
  const client = getSupabaseClient();
  let query = client
    .from('admin_articles')
    .select('id, slug, kind, image, date, sort_order, content, updated_at')
    .order('sort_order', { ascending: true })
    .limit(500);
  if (kind === 'news' || kind === 'case') {
    query = query.eq('kind', kind);
  }
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: `查询失败: ${error.message}` }, { status: 500 });
  return NextResponse.json({ articles: data ?? [] });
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
  const parsed = parseArticleBody(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_articles')
    .insert(parsed.value)
    .select('id, slug, kind, image, date, sort_order, content')
    .maybeSingle();
  if (error) {
    const msg = error.message.includes('duplicate') ? '该类型下 slug 已存在，请更换' : `创建失败: ${error.message}`;
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  invalidateArticlesCache();
  return NextResponse.json({ success: true, article: data });
}
