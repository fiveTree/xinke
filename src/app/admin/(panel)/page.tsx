import Link from 'next/link';
import { ArrowRight, Mail, MailOpen, Package } from 'lucide-react';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { getAllProductRows } from '@/lib/products-store';

export const dynamic = 'force-dynamic';

interface RecentInquiry {
  id: string;
  name: string;
  country: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default async function AdminDashboardPage() {
  const client = getSupabaseClient();

  const [rows, inquiryCountRes, unreadRes, recentRes] = await Promise.all([
    getAllProductRows(),
    client.from('inquiries').select('*', { count: 'exact', head: true }),
    client.from('inquiries').select('*', { count: 'exact', head: true }).eq('is_read', false),
    client
      .from('inquiries')
      .select('id, name, country, message, is_read, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const productCount = rows?.length ?? 0;
  const totalInquiries = inquiryCountRes.count ?? 0;
  const unreadInquiries = unreadRes.count ?? 0;
  const recent = (recentRes.data ?? []) as RecentInquiry[];

  const stats = [
    { label: '产品总数', value: productCount, icon: Package, href: '/admin/products' },
    { label: '询盘总数', value: totalInquiries, icon: Mail, href: '/admin/inquiries' },
    { label: '未读询盘', value: unreadInquiries, icon: MailOpen, href: '/admin/inquiries' },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ocean uppercase">仪表盘</h1>
      <p className="mt-1 text-sm text-ink/60">欢迎回来，这里是网站数据概览。</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group border-t-2 border-crimson bg-white p-5 transition-shadow hover:shadow-lg hover:shadow-ocean/10"
          >
            <div className="flex items-center justify-between">
              <stat.icon className="size-5 text-ocean/60" />
              <ArrowRight className="size-4 text-ink/30 transition-transform group-hover:translate-x-1 group-hover:text-crimson" />
            </div>
            <p className="mt-4 font-display text-4xl font-bold text-ocean">{stat.value}</p>
            <p className="mt-1 text-xs font-semibold tracking-widest text-ink/50 uppercase">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-base font-semibold text-ocean uppercase">最新询盘</h2>
          <Link href="/admin/inquiries" className="text-xs font-semibold text-crimson hover:underline">
            查看全部
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-ink/40">暂无询盘</p>
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((item) => (
              <li key={item.id} className="flex items-start gap-4 px-5 py-4">
                <span
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${item.is_read ? 'bg-line' : 'bg-crimson'}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">
                    {item.name}
                    {item.country && <span className="ml-2 font-normal text-ink/50">{item.country}</span>}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-ink/60">{item.message}</p>
                </div>
                <time className="shrink-0 text-xs text-ink/40">
                  {new Date(item.created_at).toLocaleString('zh-CN', { hour12: false })}
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
