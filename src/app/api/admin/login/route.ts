import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE,
  createSessionToken,
  getSessionCookieOptions,
  isHttpsRequest,
  verifyAdminCredentials,
} from '@/lib/admin-auth';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 });
  }

  const { username, password } = (body ?? {}) as Record<string, unknown>;
  const ok =
    typeof username === 'string' &&
    typeof password === 'string' &&
    (await verifyAdminCredentials(username.trim(), password));
  if (!ok) {
    return NextResponse.json({ error: '账号或密码错误' }, { status: 401 });
  }
  const cleanUsername = typeof username === 'string' ? username.trim() : '';

  const response = NextResponse.json({ success: true });
  response.cookies.set(
    ADMIN_COOKIE,
    createSessionToken(cleanUsername),
    getSessionCookieOptions(isHttpsRequest(request)),
  );
  return response;
}
