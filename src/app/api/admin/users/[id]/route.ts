import { NextRequest, NextResponse } from 'next/server';
import { getSessionUsername, isAdminRequest } from '@/lib/admin-auth';
import { deleteAdminUser, getAdminUsers } from '@/lib/users-store';

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  const { id } = await params;
  if (!id) return NextResponse.json({ error: '参数缺失' }, { status: 400 });

  // 禁止删除当前登录账号，避免误操作导致自己失去后台权限
  const sessionUsername = getSessionUsername(request);
  const list = await getAdminUsers();
  const targetUser = list?.find((u) => u.id === id) ?? null;
  if (targetUser && sessionUsername && targetUser.username === sessionUsername) {
    return NextResponse.json({ error: '不能删除当前登录的账号' }, { status: 400 });
  }

  const ok = await deleteAdminUser(id);
  if (!ok) return NextResponse.json({ error: '删除失败，账号不存在或数据库不可用' }, { status: 404 });
  return NextResponse.json({ success: true });
}