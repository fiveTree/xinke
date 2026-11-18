'use client';

import { useCallback, useEffect, useState } from 'react';
import { KeyRound, Loader2, Plus, Trash2, User } from 'lucide-react';

interface AdminUserListItem {
  id: string;
  username: string;
  created_at: string;
}

export function UsersManager({ sessionUsername }: { sessionUsername: string | null }) {
  const [users, setUsers] = useState<AdminUserListItem[] | null>(null);
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      if (!res.ok) throw new Error('加载失败');
      const data = (await res.json()) as { users: AdminUserListItem[] };
      setUsers(data.users);
    } catch {
      setError('加载账号列表失败，请稍后重试');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async () => {
    setError('');
    const name = username.trim();
    if (!name || !password) {
      setError('请填写用户名与密码');
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: name, password }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(data?.error ?? '创建失败');
        return;
      }
      setUsername('');
      setPassword('');
      await load();
    } catch {
      setError('创建失败，请稍后重试');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`确定删除账号「${name}」？删除后该账号将无法登录。`)) return;
    setDeletingId(id);
    setError('');
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(data?.error ?? '删除失败');
        return;
      }
      await load();
    } catch {
      setError('删除失败，请稍后重试');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-sm border border-line bg-white p-5">
        <h2 className="font-display text-lg font-semibold text-pine uppercase">新增账号</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label className="flex items-center gap-2 rounded-sm border border-line bg-paper px-3">
            <User className="size-4 shrink-0 text-ink/50" />
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="用户名（3-64 位字母数字）"
              className="h-11 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink/40"
            />
          </label>
          <label className="flex items-center gap-2 rounded-sm border border-line bg-paper px-3">
            <KeyRound className="size-4 shrink-0 text-ink/50" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleCreate()}
              placeholder="密码（至少 6 位）"
              className="h-11 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink/40"
            />
          </label>
          <button
            onClick={() => void handleCreate()}
            disabled={creating}
            className="inline-flex h-11 items-center gap-2 bg-pine px-6 font-display text-sm font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-pine-deep disabled:opacity-60"
          >
            {creating ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            新增
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>

      <div className="overflow-hidden rounded-sm border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper text-xs font-semibold tracking-wider text-ink/60 uppercase">
            <tr>
              <th className="px-5 py-3">用户名</th>
              <th className="px-5 py-3">创建时间</th>
              <th className="w-24 px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users === null && (
              <tr>
                <td colSpan={3} className="px-5 py-8 text-center text-ink/50">
                  加载中…
                </td>
              </tr>
            )}
            {users?.map((u) => {
              const isSelf = u.username === sessionUsername;
              return (
                <tr key={u.id} className="hover:bg-paper/60">
                  <td className="px-5 py-3 font-medium text-ink">
                    {u.username}
                    {isSelf && (
                      <span className="ml-2 rounded-sm bg-amber/15 px-2 py-0.5 text-xs font-semibold text-amber-dark">
                        当前登录
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-ink/60">{u.created_at.slice(0, 10)}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => void handleDelete(u.id, u.username)}
                      disabled={isSelf || deletingId === u.id}
                      title={isSelf ? '不能删除当前登录的账号' : '删除账号'}
                      className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-red-200 px-3 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {deletingId === u.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                      删除
                    </button>
                  </td>
                </tr>
              );
            })}
            {users !== null && users.length === 0 && (
              <tr>
                <td colSpan={3} className="px-5 py-8 text-center text-ink/50">
                  暂无账号
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}