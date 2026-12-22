import { NextRequest, NextResponse } from 'next/server';
import { after } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { notifyInquiry } from '@/lib/inquiry-mail';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { name, email, phone, country, message } = (body ?? {}) as Record<
    string,
    unknown
  >;

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof message !== 'string' ||
    !message.trim()
  ) {
    return NextResponse.json(
      { error: 'Missing required fields: name, email, message' },
      { status: 400 },
    );
  }

  if (!EMAIL_RE.test(email.trim())) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
  }

  const record = {
    name: name.trim(),
    email: email.trim(),
    phone: typeof phone === 'string' ? phone.trim() : '',
    country: typeof country === 'string' ? country.trim() : '',
    message: message.trim().slice(0, 2000),
  };

  // 落库保存（后台可查看）；失败时记录完整内容到日志，避免线索丢失
  try {
    const client = getSupabaseClient();
    const { error } = await client.from('inquiries').insert(record);
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error('[inquiry] 数据库写入失败，询盘内容已保留在日志中:', err);
    console.log('[inquiry]', { ...record, receivedAt: new Date().toISOString() });
  }

  // 响应后异步发送邮件提醒 + 客户回执（不阻塞提交；服务端会等待 after 回调完成）
  after(async () => {
    await notifyInquiry(record);
  });

  return NextResponse.json({ success: true });
}
