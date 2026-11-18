import { locales } from '@/i18n/config';
import { sanitizeHtml } from './solution-validation';

export const ARTICLE_KINDS = ['news', 'case'] as const;
export type ArticleKind = (typeof ARTICLE_KINDS)[number];

const KIND_SET = new Set<string>(ARTICLE_KINDS);
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,120}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

interface LocalePayload {
  title?: unknown;
  category?: unknown;
  excerpt?: unknown;
  body?: unknown;
}

function sanitizeLocaleContent(input: LocalePayload | undefined) {
  const obj = input ?? {};
  return {
    title: typeof obj.title === 'string' ? obj.title.trim() : '',
    category: typeof obj.category === 'string' ? obj.category.trim() : '',
    excerpt: typeof obj.excerpt === 'string' ? obj.excerpt.trim() : '',
    body: typeof obj.body === 'string' ? sanitizeHtml(obj.body.trim()) : '',
  };
}

export interface ArticlePayload {
  slug: string;
  kind: ArticleKind;
  image: string;
  date: string;
  sort_order: number;
  content: Record<string, unknown>;
}

export function parseArticleBody(
  body: unknown,
): { ok: true; value: ArticlePayload } | { ok: false; error: string } {
  const { slug, kind, image, date, sort_order, content } = (body ?? {}) as Record<string, unknown>;

  if (typeof slug !== 'string' || !SLUG_RE.test(slug.trim())) {
    return { ok: false, error: 'slug 只能包含小写字母、数字和中划线' };
  }
  if (typeof kind !== 'string' || !KIND_SET.has(kind)) {
    return { ok: false, error: '文章类型不合法（news / case）' };
  }
  const dateStr = typeof date === 'string' ? date.trim() : '';
  if (dateStr && !DATE_RE.test(dateStr)) {
    return { ok: false, error: '日期格式应为 YYYY-MM-DD' };
  }

  const contentObj = (content ?? {}) as Record<string, LocalePayload>;
  const sanitized: Record<string, unknown> = {};
  for (const locale of locales) {
    sanitized[locale] = sanitizeLocaleContent(contentObj[locale]);
  }
  const en = sanitized.en as { title: string };
  if (!en.title) {
    return { ok: false, error: '英文标题必填' };
  }

  return {
    ok: true,
    value: {
      slug: slug.trim(),
      kind: kind as ArticleKind,
      image: typeof image === 'string' ? image.trim() : '',
      date: dateStr,
      sort_order: typeof sort_order === 'number' && Number.isFinite(sort_order) ? Math.trunc(sort_order) : 0,
      content: sanitized,
    },
  };
}
