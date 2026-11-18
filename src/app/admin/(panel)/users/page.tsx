import { cookies } from 'next/headers';
import { UsersManager } from '@/components/admin/users-manager';
import { ADMIN_COOKIE, verifySessionToken } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const sessionUsername = verifySessionToken((await cookies()).get(ADMIN_COOKIE)?.value);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-pine uppercase">账号管理</h1>
      <p className="mt-1 text-sm text-ink/60">新增登录账号，或删除不再使用的账号（删除后立即无法登录）。</p>
      <div className="mt-6">
        <UsersManager sessionUsername={sessionUsername} />
      </div>
    </div>
  );
}