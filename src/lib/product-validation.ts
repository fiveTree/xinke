import { locales } from '@/i18n/config';

const CATEGORY_IDS = new Set([
  'feed-pellet-machines',
  'feed-line-equipment',
  'biomass-pellet-machines',
  'biomass-line-equipment',
]);

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,120}$/;

interface LocalePayload {
  name?: unknown;
  power?: unknown;
  output?: unknown;
  desc?: unknown;
  features?: unknown;
}

function sanitizeLocaleContent(input: LocalePayload | undefined) {
  const obj = input ?? {};
  return {
    name: typeof obj.name === 'string' ? obj.name.trim() : '',
    power: typeof obj.power === 'string' ? obj.power.trim() : '',
    output: typeof obj.output === 'string' ? obj.output.trim() : '',
    desc: typeof obj.desc === 'string' ? obj.desc.trim() : '',
    features: Array.isArray(obj.features)
      ? obj.features.filter((f): f is string => typeof f === 'string' && !!f.trim()).map((f) => f.trim())
      : [],
  };
}

export interface ProductPayload {
  slug: string;
  category_id: string;
  image: string;
  sort_order: number;
  content: Record<string, unknown>;
}

export function parseProductBody(
  body: unknown,
): { ok: true; value: ProductPayload } | { ok: false; error: string } {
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
