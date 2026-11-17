'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronUp, Mail, MailOpen, Trash2 } from 'lucide-react';

export interface InquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export function InquiryTable({ inquiries }: { inquiries: InquiryRow[] }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function toggleRead(item: InquiryRow) {
    setPendingId(item.id);
    try {
      await fetch(`/api/admin/inquiries/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_read: !item.is_read }),
      });
      router.refresh();
    } finally {
      setPendingId(null);
    }
  }

  async function handleDelete(item: InquiryRow) {
    if (!window.confirm(`确定删除 ${item.name} 的询盘吗？`)) return;
    setPendingId(item.id);
    try {
      const res = await fetch(`/api/admin/inquiries/${item.id}`, { method: 'DELETE' });
      if (!res.ok) {
        window.alert('删除失败');
        return;
      }
      router.refresh();
    } finally {
      setPendingId(null);
    }
  }

  if (inquiries.length === 0) {
    return (
      <div className="bg-white px-5 py-16 text-center text-sm text-ink/40">
        暂无询盘。客户通过网站联系表单提交后会显示在这里。
      </div>
    );
  }

  return (
    <div className="divide-y divide-line border-t-2 border-crimson bg-white">
      {inquiries.map((item) => {
        const isOpen = expanded === item.id;
        const pending = pendingId === item.id;
        return (
          <div key={item.id} className={item.is_read ? 'opacity-75' : ''}>
            <button
              type="button"
              onClick={() => setExpanded(isOpen ? null : item.id)}
              className="flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-paper/60"
            >
              <span
                className={`mt-1.5 size-2 shrink-0 rounded-full ${item.is_read ? 'bg-line' : 'bg-crimson'}`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="text-sm font-semibold text-ink">{item.name}</p>
                  {item.country && <span className="text-xs text-ink/50">{item.country}</span>}
                  {!item.is_read && (
                    <span className="bg-crimson/10 px-1.5 py-0.5 text-[10px] font-bold text-crimson uppercase">
                      新
                    </span>
                  )}
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-ink/60">{item.message}</p>
              </div>
              <time className="shrink-0 text-xs text-ink/40">
                {new Date(item.created_at).toLocaleString('zh-CN', { hour12: false })}
              </time>
              {isOpen ? (
                <ChevronUp className="size-4 shrink-0 text-ink/40" />
              ) : (
                <ChevronDown className="size-4 shrink-0 text-ink/40" />
              )}
            </button>

            {isOpen && (
              <div className="border-t border-line/60 bg-paper/50 px-5 py-4 pl-11">
                <dl className="grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-ink/50">邮箱</dt>
                    <dd>
                      <a href={`mailto:${item.email}`} className="font-medium text-ocean hover:underline">
                        {item.email}
                      </a>
                    </dd>
                  </div>
                  {item.phone && (
                    <div>
                      <dt className="text-xs text-ink/50">电话</dt>
                      <dd className="font-medium text-ink">{item.phone}</dd>
                    </div>
                  )}
                </dl>
                <div className="mt-3">
                  <dt className="text-xs text-ink/50">询盘内容</dt>
                  <dd className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-ink">{item.message}</dd>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleRead(item)}
                    disabled={pending}
                    className="inline-flex h-8 items-center gap-1.5 border border-ocean px-3 text-xs font-semibold text-ocean transition-colors hover:bg-ocean hover:text-white disabled:opacity-50"
                  >
                    {item.is_read ? <Mail className="size-3.5" /> : <MailOpen className="size-3.5" />}
                    {item.is_read ? '标记未读' : '标记已读'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    disabled={pending}
                    className="inline-flex h-8 items-center gap-1.5 border border-crimson px-3 text-xs font-semibold text-crimson transition-colors hover:bg-crimson hover:text-white disabled:opacity-50"
                  >
                    <Trash2 className="size-3.5" />
                    删除
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
