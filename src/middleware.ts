import { NextRequest, NextResponse } from 'next/server';
import { defaultLocale, locales, type Locale } from '@/i18n/config';

/**
 * 浏览器语言 (Accept-Language) 子标签 → 站点语言
 * 覆盖唯一前缀，避免 zh-TW/zh-HK/es-MX/ru 变体逐一列举的冗长
 */
const LOCALE_BY_LANG_PREFIX: Record<string, Locale> = {
  zh: 'zh',
  es: 'es',
  ru: 'ru',
  en: 'en',
};

/**
 * 目标地国家 (x-vercel-ip-country) → 站点语言
 * 按官方语言/通用语言决定，未列出国家一律回退 en
 */
const LOCALE_BY_COUNTRY: Record<string, Locale> = {
  // 中文地区
  CN: 'zh', TW: 'zh', HK: 'zh', MO: 'zh', SG: 'zh',
  // 西语地区
  ES: 'es', MX: 'es', AR: 'es', CL: 'es', CO: 'es', PE: 'es',
  VE: 'es', EC: 'es', GT: 'es', CU: 'es', BO: 'es', DO: 'es',
  HN: 'es', PY: 'es', SV: 'es', NI: 'es', CR: 'es', UY: 'es',
  PA: 'es', GQ: 'es', PR: 'es',
  // 俄语地区
  RU: 'ru', BY: 'ru', KZ: 'ru',
};

/** 从 Accept-Language 解析首选语言的规范子标签（如 zh-CN → zh） */
function parseAcceptLanguage(header: string | null): string | null {
  if (!header) return null;
  // 按 q 权重降序取前几个语言标签，跳过 * 通配
  const entries = header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.find((p) => p.trim().startsWith('q='));
      return { tag: tag.trim().toLowerCase(), q: q ? parseFloat(q.trim().slice(2)) || 0 : 1 };
    })
    .filter((e) => e.tag && e.tag !== '*')
    .sort((a, b) => b.q - a.q);
  return entries[0]?.tag ?? null;
}

/** 探测站点语言：浏览器语言优先，其次目标地国家，最后回退默认 */
function detectLocale(request: NextRequest): Locale {
  // 1. 浏览器语言（Accept-Language）：精确前缀匹配
  const accepted = parseAcceptLanguage(request.headers.get('accept-language'));
  if (accepted) {
    const byLang = LOCALE_BY_LANG_PREFIX[accepted.split('-')[0]];
    if (byLang) return byLang;
  }

  // 2. 目标地国家（Vercel 注入 x-vercel-ip-country，本地开发无此头）
  const country = request.headers.get('x-vercel-ip-country')?.trim().toUpperCase();
  if (country) {
    const byCountry = LOCALE_BY_COUNTRY[country];
    if (byCountry) return byCountry;
  }

  // 3. 匹配不到 → 回退 en
  return defaultLocale;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 已带语言前缀（en/zh/es/ru）→ 直接放行
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  );
  if (pathnameHasLocale) return NextResponse.next();

  // 裸路径 → 按探测到的语言重定向（匹配不到默认 en）
  const url = request.nextUrl.clone();
  const targetLocale = detectLocale(request);
  url.pathname = `/${targetLocale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!api|admin|_next/static|_next/image|_next/webpack|favicon.ico|.*\\..*).*)'],
};