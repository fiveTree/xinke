'use client';

import { useState } from 'react';

export function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || '登录失败');
        setLoading(false);
        return;
      }
      // 登录成功后做整页跳转：确保浏览器携带新签发的会话 Cookie 重新请求，
      // 并绕过客户端路由缓存中可能残留的未登录跳转结果
      window.location.assign('/admin');
    } catch {
      setError('网络错误，请重试');
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="username" className="mb-1.5 block text-xs font-semibold tracking-wider text-ink/70 uppercase">
          账号
        </label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
          className="h-11 w-full border border-line bg-paper px-3 text-sm outline-none transition-colors focus:border-ocean"
          placeholder="请输入账号"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs font-semibold tracking-wider text-ink/70 uppercase">
          密码
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          className="h-11 w-full border border-line bg-paper px-3 text-sm outline-none transition-colors focus:border-ocean"
          placeholder="请输入密码"
        />
      </div>
      {error && (
        <p className="border border-crimson/30 bg-crimson/5 px-3 py-2 text-xs font-medium text-crimson">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="h-11 w-full bg-crimson font-display text-sm font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-crimson-dark disabled:opacity-60"
      >
        {loading ? '登录中…' : '登 录'}
      </button>
    </form>
  );
}
