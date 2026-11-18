import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createAdminUser, getAdminUsers, validateUserInput } from '@/lib/users-store';

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  const users = await getAdminUsers();
  if (!users) return NextResponse.json({ error: '查询失败' }, { status: 500 });
  return NextResponse.json({ users });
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
  const { username, password } = (body ?? {}) as Record<string, unknown>;
  if (typeof username !== 'string' || typeof password !== 'string') {
    return NextResponse.json({ error: '参数缺失' }, { status: 400 });
  }
  const cleanName = username.trim();
  const invalid = validateUserInput(cleanName, password);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  const user = await createAdminUser(cleanName, password);
  if (!user) {
    return NextResponse.json(
      { error: '创建失败，账号可能已存在（用户名唯一）或数据库不可用' },
      { status: 409 },
    );
  }
  return NextResponse.json({ user }, { status: 201 });
}