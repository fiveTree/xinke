import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { getSiteConfig, updateSiteConfig } from '@/lib/site-config';
import { sendTestEmail } from '@/lib/inquiry-mail';

/** GET /api/admin/settings — 读取当前配置 */
export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  const config = await getSiteConfig();
  return NextResponse.json({ config });
}

/** PUT /api/admin/settings — 更新配置 */
export async function PUT(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 });
  }
  const {
    inquiry_notify_emails,
    inquiry_receipt_enabled,
    inquiry_receipt_text,
    home_video_id,
    home_video_channel,
    home_video_enabled,
  } = (body ?? {}) as Record<string, unknown>;

  const patch: {
    inquiry_notify_emails?: string[];
    inquiry_receipt_enabled?: boolean;
    inquiry_receipt_text?: string;
    home_video_id?: string;
    home_video_channel?: string;
    home_video_enabled?: boolean;
  } = {};
  if (Array.isArray(inquiry_notify_emails)) patch.inquiry_notify_emails = inquiry_notify_emails;
  if (typeof inquiry_receipt_enabled === 'boolean') patch.inquiry_receipt_enabled = inquiry_receipt_enabled;
  if (typeof inquiry_receipt_text === 'string') patch.inquiry_receipt_text = inquiry_receipt_text;
  if (typeof home_video_id === 'string') patch.home_video_id = home_video_id;
  if (typeof home_video_channel === 'string') patch.home_video_channel = home_video_channel;
  if (typeof home_video_enabled === 'boolean') patch.home_video_enabled = home_video_enabled;

  try {
    const config = await updateSiteConfig(patch);
    return NextResponse.json({ config });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '保存失败' },
      { status: 400 },
    );
  }
}

/** POST /api/admin/settings — 发送测试邮件 body: { email } */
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
  const { email } = (body ?? {}) as Record<string, unknown>;
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return NextResponse.json({ error: '请输入有效的测试邮箱' }, { status: 400 });
  }
  const result = await sendTestEmail(email.trim());
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}