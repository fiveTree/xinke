import { getDictionary } from '@/i18n';
import { locales, type Locale } from '@/i18n/config';
import { getSupabaseClient } from '@/storage/database/supabase-client';

/** 单语言产品内容（与字典中 products.categories[].items[] 同构） */
export interface ProductLocaleContent {
  name: string;
  power: string;
  output: string;
  desc: string;
  features: string[];
}

/** admin_products 表行结构 */
export interface AdminProductRow {
  id: string;
  slug: string;
  category_id: string;
  image: string;
  sort_order: number;
  content: Partial<Record<Locale, ProductLocaleContent>>;
}

/** 渲染层使用的产品项（已按语言解包） */
export interface ProductItem extends ProductLocaleContent {
  slug: string;
  image: string;
}

export interface CategoryWithProducts {
  id: string;
  name: string;
  shortName: string;
  desc: string;
  image: string;
  items: ProductItem[];
}

export const CATEGORY_IDS = [
  'feed-pellet-machines',
  'feed-line-equipment',
  'biomass-pellet-machines',
  'biomass-line-equipment',
] as const;

// ---------------- 进程内短缓存 ----------------

const CACHE_TTL_MS = 30_000;
let cache: { at: number; rows: AdminProductRow[] } | null = null;

export function invalidateProductsCache(): void {
  cache = null;
}

/** 首次访问时若表为空，用四语字典播种 */
async function seedIfEmpty(client: ReturnType<typeof getSupabaseClient>): Promise<void> {
  const { count, error } = await client
    .from('admin_products')
    .select('*', { count: 'exact', head: true });
  if (error) throw new Error(`统计产品失败: ${error.message}`);
  if ((count ?? 0) > 0) return;

  const bySlug = new Map<string, Omit<AdminProductRow, 'id'>>();
  let order = 0;
  for (const locale of locales) {
    const dict = getDictionary(locale);
    for (const category of dict.products.categories) {
      for (const item of category.items) {
        let row = bySlug.get(item.slug);
        if (!row) {
          row = {
            slug: item.slug,
            category_id: category.id,
            image: item.image,
            sort_order: order++,
            content: {},
          };
          bySlug.set(item.slug, row);
        }
        row.content[locale] = {
          name: item.name,
          power: item.power,
          output: item.output,
          desc: item.desc,
          features: item.features,
        };
      }
    }
  }

  const { error: insertError } = await client
    .from('admin_products')
    .insert([...bySlug.values()]);
  if (insertError) throw new Error(`播种产品失败: ${insertError.message}`);
}

/** 读取全部产品行；失败返回 null（调用方回退字典） */
export async function getAllProductRows(): Promise<AdminProductRow[] | null> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.rows;
  try {
    const client = getSupabaseClient();
    await seedIfEmpty(client);
    const { data, error } = await client
      .from('admin_products')
      .select('id, slug, category_id, image, sort_order, content')
      .order('sort_order', { ascending: true })
      .limit(500);
    if (error) throw new Error(`查询产品失败: ${error.message}`);
    const rows = (data ?? []) as AdminProductRow[];
    cache = { at: Date.now(), rows };
    return rows;
  } catch (err) {
    console.error('[products] 数据库不可用，回退到内置字典数据:', err);
    return null;
  }
}

function rowToItem(row: AdminProductRow, lang: Locale, dictSlug?: ProductItem): ProductItem {
  const c = row.content[lang] ?? row.content.en;
  if (c) {
    return { slug: row.slug, image: row.image, ...c };
  }
  // 极端兜底：行存在但内容为空
  return (
    dictSlug ?? { slug: row.slug, image: row.image, name: row.slug, power: '', output: '', desc: '', features: [] }
  );
}

/** 前台产品中心数据：分类元数据始终来自字典，产品项优先取数据库 */
export async function getCategories(lang: Locale): Promise<CategoryWithProducts[]> {
  const dict = getDictionary(lang);
  const rows = await getAllProductRows();

  return dict.products.categories.map((category) => {
    if (!rows) {
      return {
        id: category.id,
        name: category.name,
        shortName: category.shortName,
        desc: category.desc,
        image: category.image,
        items: category.items.map((item) => ({
          slug: item.slug,
          image: item.image,
          name: item.name,
          power: item.power,
          output: item.output,
          desc: item.desc,
          features: item.features,
        })),
      };
    }
    const dictBySlug = new Map(category.items.map((item) => [item.slug, item]));
    const items = rows
      .filter((row) => row.category_id === category.id)
      .map((row) => {
        const dictItem = dictBySlug.get(row.slug);
        return rowToItem(row, lang, dictItem ? { ...dictItem } : undefined);
      });
    return {
      id: category.id,
      name: category.name,
      shortName: category.shortName,
      desc: category.desc,
      image: category.image,
      items,
    };
  });
}

export interface ProductWithCategory {
  product: ProductItem;
  category: { id: string; name: string; shortName: string };
  related: ProductItem[];
}

export async function getProductBySlug(
  lang: Locale,
  slug: string,
): Promise<ProductWithCategory | null> {
  const categories = await getCategories(lang);
  for (const category of categories) {
    const product = category.items.find((item) => item.slug === slug);
    if (product) {
      return {
        product,
        category: { id: category.id, name: category.name, shortName: category.shortName },
        related: category.items.filter((item) => item.slug !== slug).slice(0, 4),
      };
    }
  }
  return null;
}
