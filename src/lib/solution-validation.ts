import { locales } from '@/i18n/config';

const CATEGORY_IDS = new Set(['animal-feed', 'biomass']);

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,120}$/;

interface LocalePayload {
  name?: unknown;
  scenario?: unknown;
  body?: unknown;
}

/** 富文本基础消毒：去 script/iframe/事件属性/javascript: 链接（方案与文章共用） */
export function sanitizeHtml(html: string): string {
  return html
    .replace(/<\s*(script|iframe|object|embed|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed|form)[^>]*\/?>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["']?)\s*javascript:[^"'>\s]*\2/gi, '$1="#"');
}

function sanitizeLocaleContent(input: LocalePayload | undefined) {
  const obj = input ?? {};
  return {
    name: typeof obj.name === 'string' ? obj.name.trim() : '',
    scenario: typeof obj.scenario === 'string' ? obj.scenario.trim() : '',
    body: typeof obj.body === 'string' ? sanitizeHtml(obj.body.trim()) : '',
  };
}

export interface SolutionPayload {
  slug: string;
  category_id: string;
  image: string;
  sort_order: number;
  content: Record<string, unknown>;
}

export function parseSolutionBody(
  body: unknown,
): { ok: true; value: SolutionPayload } | { ok: false; error: string } {
  const { slug, category_id, image, sort_order, content } = (body ?? {}) as Record<string, unknown>;

  if (typeof slug !== 'string' || !SLUG_RE.test(slug.trim())) {
    return { ok: false, error: 'slug 只能包含小写字母、数字和中划线' };
  }
  if (typeof category_id !== 'string' || !CATEGORY_IDS.has(category_id)) {
    return { ok: false, error: '分类不合法' };
  }

  const contentObj = (content ?? {}) as Record<string, LocalePayload>;
  const sanitized: Record<string, unknown> = {};
  for (const locale of locales) {
    sanitized[locale] = sanitizeLocaleContent(contentObj[locale]);
  }
  const en = sanitized.en as { name: string };
  if (!en.name) {
    return { ok: false, error: '英文名称必填' };
  }

  return {
    ok: true,
    value: {
      slug: slug.trim(),
      category_id,
      image: typeof image === 'string' ? image.trim() : '',
      sort_order: typeof sort_order === 'number' && Number.isFinite(sort_order) ? Math.trunc(sort_order) : 0,
      content: sanitized,
    },
  };
}
