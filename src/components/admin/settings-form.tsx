'use client';

import { useState } from 'react';
import type { SiteConfig } from '@/lib/site-config';

interface Props {
  initial: SiteConfig;
}

export function SettingsForm({ initial }: Props) {
  const [emailsText, setEmailsText] = useState(initial.inquiry_notify_emails.join('\n'));
  const [receiptEnabled, setReceiptEnabled] = useState(initial.inquiry_receipt_enabled);
  const [receiptText, setReceiptText] = useState(initial.inquiry_receipt_text);
  const [testEmail, setTestEmail] = useState(initial.inquiry_notify_emails[0] ?? '');
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    const emails = emailsText
      .split(/[\n,，;；]/)
      .map((it) => it.trim())
      .filter(Boolean);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inquiry_notify_emails: emails, inquiry_receipt_enabled: receiptEnabled, inquiry_receipt_text: receiptText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '保存失败');
      setMessage({ type: 'ok', text: '保存成功，立即生效' });
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : '保存失败' });
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testEmail.trim())) {
      setMessage({ type: 'err', text: '请输入有效的测试邮箱' });
      return;
    }
    setTesting(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail.trim() }),
      });
      const data = await res.json();
      setMessage(data.ok ? { type: 'ok', text: data.message } : { type: 'err', text: data.message || data.error || '发送失败' });
    } catch {
      setMessage({ type: 'err', text: '网络错误，请重试' });
    } finally {
      setTesting(false);
    }
  }

  const inputCls =
    'w-full rounded-sm border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-ink/40 focus:border-pine focus:outline-none';

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-sm border border-line bg-white p-5 shadow-sm">
        <h2 className="font-display text-base font-bold uppercase text-pine">询盘邮件提醒</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink/60">
          客户提交询盘时，系统自动向下列邮箱发送提醒邮件。每行一个邮箱（最多 10 个）。
        </p>
        <label className="mt-4 block text-xs font-medium text-ink/70">提醒收件邮箱</label>
        <textarea
          value={emailsText}
          onChange={(e) => setEmailsText(e.target.value)}
          rows={4}
          placeholder={'llcz2025@gmail.com'}
          className={`${inputCls} mt-1.5 font-mono`}
        />

        <div className="mt-5 border-t border-line pt-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={receiptEnabled}
              onChange={(e) => setReceiptEnabled(e.target.checked)}
              className="size-4 accent-pine"
            />
            <span className="text-sm text-ink">向客户发送回执邮件（提升专业度）</span>
          </label>
          {receiptEnabled && (
            <div className="mt-3">
              <label className="block text-xs font-medium text-ink/70">
                回执正文模板（可选，{'{customerName}'} 会被客户姓名替换）
              </label>
              <textarea
                value={receiptText}
                onChange={(e) => setReceiptText(e.target.value)}
                rows={5}
                placeholder={'留空使用默认英文模板'}
                className={`${inputCls} mt-1.5`}
              />
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-sm bg-pine px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-deep disabled:opacity-50"
          >
            {saving ? '保存中…' : '保存配置'}
          </button>
          {message && (
            <span className={`text-sm ${message.type === 'ok' ? 'text-pine' : 'text-red-600'}`}>
              {message.text}
            </span>
          )}
        </div>
      </div>

      <div className="rounded-sm border border-line bg-white p-5 shadow-sm">
        <h2 className="font-display text-base font-bold uppercase text-pine">发送测试邮件</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink/60">
          配置好 Resend 后，可先发送一封测试邮件确认链路正常（先保存左侧配置再测试）。
        </p>
        <label className="mt-4 block text-xs font-medium text-ink/70">测试收件邮箱</label>
        <input
          value={testEmail}
          onChange={(e) => setTestEmail(e.target.value)}
          placeholder="you@example.com"
          className={`${inputCls} mt-1.5 font-mono`}
        />
        <button
          type="button"
          onClick={handleTest}
          disabled={testing}
          className="mt-4 rounded-sm border border-pine px-5 py-2.5 text-sm font-semibold text-pine transition-colors hover:bg-pine hover:text-white disabled:opacity-50"
        >
          {testing ? '发送中…' : '发送测试邮件'}
        </button>
        <p className="mt-4 text-xs leading-relaxed text-ink/50">
          提示：提醒邮件会发送给上面「提醒收件邮箱」中的每个地址；测试邮件则发到你这里填的地址。
        </p>
      </div>
    </div>
  );
}