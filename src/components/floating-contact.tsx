'use client';

import { useEffect, useState } from 'react';
import { ArrowUp, Mail, MessageCircle } from 'lucide-react';

interface FloatingContactProps {
  phone: string;
  email: string;
  whatsappLabel: string;
  emailLabel: string;
  backToTop: string;
}

const itemCls =
  'group relative flex size-11 items-center justify-center bg-pine-deep text-white shadow-lg shadow-pine-deep/30 transition-colors duration-300 clip-corner hover:bg-amber hover:text-pine-deep focus-visible:bg-amber focus-visible:text-pine-deep';

const panelCls =
  'pointer-events-none absolute top-1/2 right-full mr-2.5 -translate-y-1/2 translate-x-2 bg-pine-deep px-3.5 py-2 whitespace-nowrap opacity-0 shadow-xl transition-all duration-300 clip-corner group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-x-0 group-focus-within:opacity-100';

export function FloatingContact({
  phone,
  email,
  whatsappLabel,
  emailLabel,
  backToTop,
}: FloatingContactProps) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 480);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const waNumber = phone.replace(/\D/g, '');

  return (
    <div className="fixed right-4 bottom-6 z-50 flex flex-col items-end gap-2 sm:right-6 sm:bottom-8">
      <a
        href={`https://wa.me/${waNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={whatsappLabel}
        className={itemCls}
      >
        <MessageCircle className="size-5" />
        <span className={panelCls}>
          <span className="block text-[10px] font-medium tracking-[0.2em] text-amber uppercase">
            {whatsappLabel}
          </span>
          <span className="mt-0.5 block font-display text-sm font-semibold text-white">
            {phone}
          </span>
        </span>
      </a>

      <a href={`mailto:${email}`} aria-label={emailLabel} className={itemCls}>
        <Mail className="size-5" />
        <span className={panelCls}>
          <span className="block text-[10px] font-medium tracking-[0.2em] text-amber uppercase">
            {emailLabel}
          </span>
          <span className="mt-0.5 block font-display text-sm font-semibold text-white">
            {email}
          </span>
        </span>
      </a>

      {showTop && (
        <button
          type="button"
          aria-label={backToTop}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className={itemCls}
        >
          <ArrowUp className="size-5" />
          <span className={panelCls}>
            <span className="block font-display text-sm font-semibold text-white">
              {backToTop}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
