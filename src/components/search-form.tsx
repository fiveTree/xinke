'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';

interface SearchFormProps {
  lang: string;
  label: string;
  placeholder: string;
  button: string;
  defaultValue?: string;
}

export function SearchForm({ lang, label, placeholder, button, defaultValue = '' }: SearchFormProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Hydration 安全：defaultValue 在服务端也参与渲染，仅在客户端完成后才允许跳转
  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!mounted || !q) return;
    router.push(`/${lang}/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <form onSubmit={onSearch} className="mx-auto flex w-full max-w-2xl gap-2" role="search">
      <label htmlFor="site-search" className="sr-only">
        {label}
      </label>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink/40" />
        <input
          id="site-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="h-13 w-full border border-line bg-white pr-4 pl-12 text-base text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-pine clip-corner"
        />
      </div>
      <button
        type="submit"
        className="inline-flex h-13 shrink-0 items-center gap-2 bg-amber px-6 font-display text-sm font-semibold tracking-widest text-pine-deep uppercase transition-colors hover:bg-amber-dark clip-corner"
      >
        <Search className="size-4" />
        {button}
      </button>
    </form>
  );
}