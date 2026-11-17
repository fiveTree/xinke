import type { Metadata } from 'next';
import { LoginForm } from '@/components/admin/login-form';

export const metadata: Metadata = { title: '登录 - 管理后台' };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ocean-deep px-4">
      <div className="w-full max-w-sm">
        <div className="border-t-4 border-crimson bg-white p-8 shadow-2xl">
          <div className="mb-8 text-center">
            <p className="font-display text-2xl font-bold tracking-wide text-ocean uppercase">
              新颗重工
            </p>
            <p className="mt-1 text-xs tracking-[0.3em] text-ink/50 uppercase">管理后台</p>
          </div>
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-white/40">
          XINKE Heavy Industry Admin Panel
        </p>
      </div>
    </div>
  );
}
