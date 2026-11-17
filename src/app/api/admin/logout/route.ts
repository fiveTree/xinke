import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, getSessionCookieOptions, isHttpsRequest } from '@/lib/admin-auth';

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true });
  // 清除 Cookie 必须使用与设置时相同的属性（分区 Cookie 需带 Partitioned 才能匹配清除）
  response.cookies.set(ADMIN_COOKIE, '', {
    ...getSessionCookieOptions(isHttpsRequest(request)),
    maxAge: 0,
  });
  return response;
}
