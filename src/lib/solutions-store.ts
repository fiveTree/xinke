import { getDictionary } from '@/i18n';
import { locales, type Locale } from '@/i18n/config';
import { getSupabaseClient } from '@/storage/database/supabase-client';

/** 单语言解决方案内容。body 为富文本 HTML（后台富文本编辑器产出） */
export interface SolutionLocaleContent {
  name: string;
  scenario: string;
  body: string;
}

/** admin_solutions 表行结构 */
export interface AdminSolutionRow {
  id: string;
  slug: string;
  category_id: string;
  image: string;
  sort_order: number;
  content: Partial<Record<Locale, SolutionLocaleContent>>;
}

/** 渲染层使用的方案项（已按语言解包） */
export interface SolutionItem extends SolutionLocaleContent {
  slug: string;
  category_id: string;
  image: string;
}

export const SOLUTION_CATEGORY_IDS = ['animal-feed', 'biomass'] as const;
export type SolutionCategoryId = (typeof SOLUTION_CATEGORY_IDS)[number];

// ---------------- 进程内短缓存 ----------------

const CACHE_TTL_MS = 30_000;
let cache: { at: number; rows: AdminSolutionRow[] } | null = null;

export function invalidateSolutionsCache(): void {
  cache = null;
}

interface SeedSource {
  slug: string;
  category_id: SolutionCategoryId;
  image: string;
  name: string;
  scenario: string;
}

/** 从某语言字典提取种子方案（动物 10 + 生物质 6） */
function seedSourceFromDict(locale: Locale): SeedSource[] {
  const dict = getDictionary(locale);
  const out: SeedSource[] = [];
  for (const item of dict.solutions.animals.items) {
    const slug = item.image.split('/').pop()?.replace('.jpg', '') ?? item.name;
    out.push({ slug, category_id: 'animal-feed', image: item.image, name: item.name, scenario: item.description });
  }
  for (const item of dict.solutions.materials) {
    const raw = item.image.split('/').pop()?.replace('.jpg', '') ?? item.name;
    out.push({ slug: raw.replace(/^material-/, ''), category_id: 'biomass', image: item.image, name: item.name, scenario: item.description });
  }
  return out;
}

const BODY_TEMPLATES: Record<Locale, Record<SolutionCategoryId, (name: string, scenario: string) => string>> = {
  zh: {
    'animal-feed': (name, scenario) =>
      `<p>${scenario}</p><h3>配方与原料适配</h3><p>针对${name}的采食特点与营养需求，生产线支持玉米、豆粕、麸皮、草粉等多种原料配比，可按客户配方灵活调整粉碎细度与混合均匀度。</p><h3>推荐工艺与设备</h3><p>标准流程：原料接收 → 粉碎 → 配料混合 → 调质制粒 → 冷却 → 筛分包装。按产能需求匹配主机型号与模具孔径，确保颗粒成型率与熟化度。</p><h3>项目交付与支持</h3><p>提供厂房布局设计、安装调试、操作培训与一年质保，易损件长期供应，支持整线交钥匙工程。</p>`,
    biomass: (name, scenario) =>
      `<p>${scenario}</p><h3>原料预处理</h3><p>针对${name}的尺寸与含水率，配置破碎、粉碎与烘干工序，将水分稳定控制在制粒要求范围内。</p><h3>制粒与成型</h3><p>根据原料纤维特性匹配环模压缩比与主机功率，配套冷却与筛分，成品颗粒密度高、成型率稳定。</p><h3>项目交付与支持</h3><p>提供工艺设计、安装调试、操作培训与一年质保，易损件长期供应，支持整线交钥匙工程。</p>`,
  },
  en: {
    'animal-feed': (name, scenario) =>
      `<p>${scenario}</p><h3>Formula & Raw Materials</h3><p>Tuned to the feeding habits and nutrition needs of ${name}, the line handles corn, soybean meal, bran, grass meal and more — grinding fineness and mixing uniformity adapt to your formula.</p><h3>Process & Equipment</h3><p>Standard flow: intake → grinding → batching & mixing → conditioning & pelleting → cooling → screening & packing. Machine model and die aperture are matched to your target capacity for high pelletizing rate and gelatinization.</p><h3>Delivery & Support</h3><p>Plant layout design, installation & commissioning, operator training and a one-year warranty, with long-term spare parts supply and turnkey project support.</p>`,
    biomass: (name, scenario) =>
      `<p>${scenario}</p><h3>Raw Material Preparation</h3><p>For the size and moisture of ${name}, crushing, grinding and drying are configured to keep moisture steadily within the pelleting window.</p><h3>Pelleting & Forming</h3><p>Die compression ratio and main power are matched to fiber characteristics, with cooling and screening for dense, stable pellets.</p><h3>Delivery & Support</h3><p>Process design, installation & commissioning, operator training and a one-year warranty, with long-term spare parts supply and turnkey project support.</p>`,
  },
  es: {
    'animal-feed': (name, scenario) =>
      `<p>${scenario}</p><h3>Fórmula y materias primas</h3><p>Adaptada a los hábitos alimenticios de ${name}, la línea admite maíz, harina de soja, salvado, harina de pasto y más; la molienda y la mezcla se ajustan a su fórmula.</p><h3>Proceso y equipos</h3><p>Flujo estándar: recepción → molienda → dosificación y mezcla → acondicionado y peletizado → enfriamiento → cribado y envasado. El modelo y la matriz se eligen según la capacidad objetivo.</p><h3>Entrega y soporte</h3><p>Diseño de planta, instalación y puesta en marcha, capacitación y un año de garantía, con repuestos a largo plazo y proyectos llave en mano.</p>`,
    biomass: (name, scenario) =>
      `<p>${scenario}</p><h3>Preparación de la materia prima</h3><p>Según el tamaño y la humedad de ${name}, se configuran trituración, molienda y secado para mantener la humedad dentro del rango de peletización.</p><h3>Peletizado y conformado</h3><p>La relación de compresión de la matriz y la potencia se ajustan a las fibras, con enfriamiento y cribado para pellets densos y estables.</p><h3>Entrega y soporte</h3><p>Diseño del proceso, instalación y puesta en marcha, capacitación y un año de garantía, con repuestos a largo plazo y proyectos llave en mano.</p>`,
  },
  ru: {
    'animal-feed': (name, scenario) =>
      `<p>${scenario}</p><h3>Рецептура и сырьё</h3><p>С учётом особенностей кормления: ${name}. Линия работает с кукурузой, шротом, отрубями, травяной мукой и др. — тонкость помола и качество смешивания подстраиваются под вашу рецептуру.</p><h3>Процесс и оборудование</h3><p>Стандартная схема: приём → дробление → дозирование и смешивание → кондиционирование и гранулирование → охлаждение → просеивание и фасовка. Модель и матрица подбираются под целевую производительность.</p><h3>Поставка и поддержка</h3><p>Проектировка цеха, монтаж и пусконаладка, обучение персонала и гарантия 1 год, долгосрочная поставка запчастей, проекты «под ключ».</p>`,
    biomass: (name, scenario) =>
      `<p>${scenario}</p><h3>Подготовка сырья</h3><p>Под размер и влажность сырья (${name}) настраиваются дробление, измельчение и сушка — влажность стабильно в рабочем диапазоне гранулирования.</p><h3>Гранулирование</h3><p>Степень сжатия матрицы и мощность подбираются под характеристики волокна; охлаждение и просеивание дают плотные стабильные гранулы.</p><h3>Поставка и поддержка</h3><p>Проектирование процесса, монтаж и пусконаладка, обучение и гарантия 1 год, долгосрочная поставка запчастей, проекты «под ключ».</p>`,
  },
};

/** 首次访问时若表为空，用四语字典播种 */
async function seedIfEmpty(client: ReturnType<typeof getSupabaseClient>): Promise<void> {
  const { count, error } = await client
    .from('admin_solutions')
    .select('*', { count: 'exact', head: true });
  if (error) throw new Error(`统计方案失败: ${error.message}`);
  if ((count ?? 0) > 0) return;

  const bySlug = new Map<string, Omit<AdminSolutionRow, 'id'>>();
  let order = 0;
  for (const locale of locales) {
    for (const item of seedSourceFromDict(locale)) {
      let row = bySlug.get(item.slug);
      if (!row) {
        row = {
          slug: item.slug,
          category_id: item.category_id,
          image: item.image,
          sort_order: order++,
          content: {},
        };
        bySlug.set(item.slug, row);
      }
      row.content[locale] = {
        name: item.name,
        scenario: item.scenario,
        body: BODY_TEMPLATES[locale][item.category_id](item.name, item.scenario),
      };
    }
  }

  const { error: insertError } = await client
    .from('admin_solutions')
    .insert([...bySlug.values()]);
  if (insertError) throw new Error(`播种方案失败: ${insertError.message}`);
}

/** 读取全部方案行；失败返回 null（调用方回退字典） */
export async function getAllSolutionRows(): Promise<AdminSolutionRow[] | null> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.rows;
  try {
    const client = getSupabaseClient();
    await seedIfEmpty(client);
    const { data, error } = await client
      .from('admin_solutions')
      .select('id, slug, category_id, image, sort_order, content')
      .order('sort_order', { ascending: true })
      .limit(500);
    if (error) throw new Error(`查询方案失败: ${error.message}`);
    const rows = (data ?? []) as AdminSolutionRow[];
    cache = { at: Date.now(), rows };
    return rows;
  } catch (err) {
    console.error('[solutions] 数据库不可用，回退到内置字典数据:', err);
    return null;
  }
}

/** 字典兜底数据（DB 不可用时保证前台可渲染） */
function fallbackRows(): AdminSolutionRow[] {
  const bySlug = new Map<string, AdminSolutionRow>();
  let order = 0;
  for (const locale of locales) {
    for (const item of seedSourceFromDict(locale)) {
      let row = bySlug.get(item.slug);
      if (!row) {
        row = {
          id: `fallback-${item.slug}`,
          slug: item.slug,
          category_id: item.category_id,
          image: item.image,
          sort_order: order++,
          content: {},
        };
        bySlug.set(item.slug, row);
      }
      row.content[locale] = {
        name: item.name,
        scenario: item.scenario,
        body: BODY_TEMPLATES[locale][item.category_id](item.name, item.scenario),
      };
    }
  }
  return [...bySlug.values()];
}

function rowToItem(row: AdminSolutionRow, lang: Locale): SolutionItem {
  const c = row.content[lang] ?? row.content.en;
  return {
    slug: row.slug,
    category_id: row.category_id,
    image: row.image,
    name: c?.name ?? row.slug,
    scenario: c?.scenario ?? '',
    body: c?.body ?? '',
  };
}

/** 前台方案列表：按分类分组的方案项 */
export async function getSolutionsByCategory(
  lang: Locale
): Promise<{ categoryId: SolutionCategoryId; items: SolutionItem[] }[]> {
  const rows = (await getAllSolutionRows()) ?? fallbackRows();
  return SOLUTION_CATEGORY_IDS.map((categoryId) => ({
    categoryId,
    items: rows
      .filter((r) => r.category_id === categoryId)
      .map((r) => rowToItem(r, lang)),
  }));
}

/** 前台方案详情 */
export async function getSolutionBySlug(lang: Locale, slug: string): Promise<SolutionItem | null> {
  const rows = (await getAllSolutionRows()) ?? fallbackRows();
  const row = rows.find((r) => r.slug === slug);
  return row ? rowToItem(row, lang) : null;
}

/** 静态生成用：全部 slug */
export async function getAllSolutionSlugs(): Promise<string[]> {
  const rows = (await getAllSolutionRows()) ?? fallbackRows();
  return rows.map((r) => r.slug);
}
