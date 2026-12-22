'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Briefcase, ExternalLink, Layers, LayoutDashboard, LogOut, Mail, Menu, Newspaper, Package, Settings, UserCog, X } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/admin', label: '仪表盘', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: '产品管理', icon: Package, exact: false },
  { href: '/admin/solutions', label: '解决方案', icon: Layers, exact: false },
  { href: '/admin/news', label: '新闻管理', icon: Newspaper, exact: false },
  { href: '/admin/cases', label: '案例研究', icon: Briefcase, exact: false },
  { href: '/admin/inquiries', label: '询盘管理', icon: Mail, exact: false },
  { href: '/admin/settings', label: '系统设置', icon: Settings, exact: false },
  { href: '/admin/users', label: '账号管理', icon: UserCog, exact: false },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    // 登出后整页跳转，避免客户端路由缓存残留已登录内容
    window.location.assign('/admin/login');
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
              active
                ? 'border-l-2 border-amber bg-white/10 text-white'
                : 'border-l-2 border-transparent text-white/60 hover:bg-white/5 hover:text-white'
            }`}
          >
            <item.icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-white/10 p-3">
      <Link
        href="/zh"
        target="_blank"
        className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/60 transition-colors hover:text-white"
      >
        <ExternalLink className="size-4" />
        查看网站
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm text-white/60 transition-colors hover:text-amber"
      >
        <LogOut className="size-4" />
        退出登录
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* 桌面端侧边栏 */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-pine-deep lg:flex">
        <div className="border-b border-white/10 px-5 py-5">
          <p className="font-display text-lg font-bold tracking-wide text-white uppercase">新颗重工</p>
          <p className="mt-0.5 text-[10px] tracking-[0.3em] text-white/40 uppercase">管理后台</p>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto py-4">{nav}</div>
        {footer}
      </aside>

      {/* 移动端顶栏 */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between bg-pine-deep px-4 lg:hidden">
        <p className="font-display text-base font-bold tracking-wide text-white uppercase">新颗重工 · 后台</p>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex size-10 items-center justify-center text-white"
          aria-label="菜单"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* 移动端抽屉 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 lg:hidden" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <aside
            className="absolute inset-y-0 left-0 flex w-64 flex-col bg-pine-deep pt-14"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-1 flex-col py-4">{nav}</div>
            {footer}
          </aside>
        </div>
      )}

      {/* 主内容区 */}
      <main className="flex-1 pt-14 lg:pl-60 lg:pt-0">
        <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
