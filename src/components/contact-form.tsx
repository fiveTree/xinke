'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, Send } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Dictionary } from '@/i18n';

type FormDict = Dictionary['form'];

type Status = 'idle' | 'submitting' | 'success' | 'error';

export function ContactForm({
  dict,
  productName,
}: {
  dict: FormDict;
  productName?: string;
}) {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const userMessage = String(data.get('message') ?? '').trim();
    const payload = {
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      phone: String(data.get('phone') ?? '').trim(),
      country: String(data.get('country') ?? '').trim(),
      message: productName
        ? `${dict.productLabel}: ${productName}\n${userMessage}`
        : userMessage,
    };

    if (!payload.name || !payload.email || !payload.message) {
      setErrorMsg(dict.required);
      setStatus('error');
      return;
    }

    setStatus('submitting');
    setErrorMsg('');

    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
      }
      setStatus('success');
      form.reset();
    } catch {
      setErrorMsg(dict.error);
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center border border-line bg-white p-8 text-center">
        <span className="flex size-14 items-center justify-center bg-pine text-white clip-corner">
          <Send className="size-6" />
        </span>
        <p className="mt-5 max-w-md text-base leading-relaxed text-ink">
          {dict.success}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {productName && (
        <div className="space-y-1.5">
          <Label htmlFor="inquiry-product">{dict.productLabel}</Label>
          <Input
            id="inquiry-product"
            name="product"
            readOnly
            value={productName}
            className="h-11 rounded-sm border-amber/60 bg-amber/10 font-semibold text-pine"
          />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="inquiry-name">{dict.name} *</Label>
          <Input
            id="inquiry-name"
            name="name"
            required
            placeholder={dict.namePlaceholder}
            className="h-11 rounded-sm border-line bg-white"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="inquiry-email">{dict.email} *</Label>
          <Input
            id="inquiry-email"
            name="email"
            type="email"
            required
            placeholder={dict.emailPlaceholder}
            className="h-11 rounded-sm border-line bg-white"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="inquiry-phone">{dict.phone}</Label>
          <Input
            id="inquiry-phone"
            name="phone"
            placeholder={dict.phonePlaceholder}
            className="h-11 rounded-sm border-line bg-white"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="inquiry-country">{dict.country}</Label>
          <Input
            id="inquiry-country"
            name="country"
            placeholder={dict.countryPlaceholder}
            className="h-11 rounded-sm border-line bg-white"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="inquiry-message">{dict.message} *</Label>
        <Textarea
          id="inquiry-message"
          name="message"
          required
          rows={5}
          placeholder={dict.messagePlaceholder}
          className="rounded-sm border-line bg-white"
        />
      </div>

      {status === 'error' && errorMsg && (
        <p className="border-l-2 border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="inline-flex h-12 w-full items-center justify-center gap-2 bg-amber px-7 font-display text-sm font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner hover:bg-amber-dark disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {status === 'submitting' ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            {dict.submitting}
          </>
        ) : (
          <>
            <Send className="size-4" />
            {dict.submit}
          </>
        )}
      </button>
    </form>
  );
}
