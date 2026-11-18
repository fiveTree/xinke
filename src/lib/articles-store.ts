import { getDictionary } from '@/i18n';
import { locales, type Locale } from '@/i18n/config';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import type { ArticleKind } from './article-validation';

/** 单语言文章内容。body 为富文本 HTML（后台富文本编辑器产出） */
export interface ArticleLocaleContent {
  title: string;
  category: string;
  excerpt: string;
  body: string;
}

/** admin_articles 表行结构 */
export interface AdminArticleRow {
  id: string;
  slug: string;
  kind: string;
  image: string;
  date: string;
  sort_order: number;
  content: Partial<Record<Locale, ArticleLocaleContent>>;
}

/** 渲染层使用的文章项（已按语言解包） */
export interface ArticleItem extends ArticleLocaleContent {
  slug: string;
  kind: string;
  image: string;
  date: string;
}

/** 字典新闻条目同时作为案例研究的种子（原 news.items 中分类为 Case Studies 的两条） */
const CASE_SEED_SLUGS = ['indonesia-6-8tph-waste-wood', 'thailand-120000-ton-rubber-wood'];

// ---------------- 进程内短缓存 ----------------

const CACHE_TTL_MS = 30_000;
let cache: { at: number; rows: AdminArticleRow[] } | null = null;

export function invalidateArticlesCache(): void {
  cache = null;
}

interface SeedSource {
  slug: string;
  kind: ArticleKind;
  image: string;
  date: string;
  title: string;
  category: string;
  excerpt: string;
}

/** 从某语言字典提取种子文章（新闻 3 条 + 案例 2 条） */
function seedSourceFromDict(locale: Locale): SeedSource[] {
  const dict = getDictionary(locale);
  const out: SeedSource[] = [];
  for (const item of dict.news.items) {
    out.push({
      slug: item.slug,
      kind: 'news',
      image: item.image,
      date: item.date,
      title: item.title,
      category: item.category,
      excerpt: item.excerpt,
    });
  }
  for (const item of dict.news.items) {
    if (!CASE_SEED_SLUGS.includes(item.slug)) continue;
    out.push({
      slug: item.slug,
      kind: 'case',
      image: item.image,
      date: item.date,
      title: item.title,
      category: item.category,
      excerpt: item.excerpt,
    });
  }
  return out;
}

/** 种子正文模板：摘录 + 结构化小节（后台可编辑替换） */
const BODY_TEMPLATES: Record<Locale, Record<ArticleKind, (excerpt: string) => string>> = {
  zh: {
    news: (excerpt) =>
      `<p>${excerpt}</p><h3>动态详情</h3><p>本条动态来自新颗重工的项目交付与公司运营一线。更多交付细节、设备配置与运行数据，欢迎联系我们的工程师团队获取完整资料。</p><h3>关于新颗重工</h3><p>郑州新颗重工机械有限公司专注颗粒设备 12 年，产品覆盖饲料与生物质颗粒机、粉碎机、搅拌机、冷却机及成套生产线，服务全球客户。</p>`,
    case: (excerpt) =>
      `<p>${excerpt}</p><h3>客户需求</h3><p>客户需要稳定的颗粒产能与可靠的连续运行能力，并希望控制单位能耗与后期维护成本。</p><h3>方案配置</h3><p>新颗重工按原料特性配置破碎、烘干、粉碎、制粒、冷却与包装完整工艺段，主机功率与模具孔径按产能目标匹配。</p><h3>运行成效</h3><p>产线投产后运行稳定，颗粒成型率高，客户对设备品质与一站式交付服务给予高度认可。</p>`,
  },
  en: {
    news: (excerpt) =>
      `<p>${excerpt}</p><h3>About This Update</h3><p>This update comes from XINKE's project delivery and operations frontline. For full delivery details, equipment configuration and performance data, contact our engineering team.</p><h3>About XINKE</h3><p>Zhengzhou XINKE Heavy Industry has focused on pellet equipment for 12 years — feed & biomass pellet machines, grinders, mixers, coolers and complete lines for customers worldwide.</p>`,
    case: (excerpt) =>
      `<p>${excerpt}</p><h3>Customer Needs</h3><p>The customer required stable pellet output with reliable continuous operation, while keeping energy consumption and maintenance costs under control.</p><h3>Solution Configuration</h3><p>XINKE configured the full process — chipping, drying, grinding, pelletizing, cooling and packing — matched to raw material characteristics and capacity targets.</p><h3>Results</h3><p>The line runs stably with a high pelletizing rate. The customer highly recognized our equipment quality and one-stop delivery service.</p>`,
  },
  es: {
    news: (excerpt) =>
      `<p>${excerpt}</p><h3>Sobre esta noticia</h3><p>Esta noticia proviene de la entrega de proyectos y operaciones de XINKE. Para detalles completos, configuración de equipos y datos de rendimiento, contacte a nuestro equipo de ingeniería.</p><h3>Acerca de XINKE</h3><p>Zhengzhou XINKE Heavy Industry lleva 12 años especializada en equipos de peletización: máquinas de pellets para alimento y biomasa, molinos, mezcladoras, enfriadoras y líneas completas para clientes en todo el mundo.</p>`,
    case: (excerpt) =>
      `<p>${excerpt}</p><h3>Necesidades del cliente</h3><p>El cliente requería una producción de pellets estable con operación continua fiable, controlando el consumo de energía y los costos de mantenimiento.</p><h3>Configuración de la solución</h3><p>XINKE configuró el proceso completo — chipeado, secado, molienda, peletizado, enfriamiento y envasado — según las características de la materia prima y la capacidad objetivo.</p><h3>Resultados</h3><p>La línea opera de forma estable con una alta tasa de peletización. El cliente reconoció la calidad de los equipos y el servicio de entrega integral.</p>`,
  },
  ru: {
    news: (excerpt) =>
      `<p>${excerpt}</p><h3>Об этой новости</h3><p>Новость с передовой проектов и производства XINKE. За подробностями о поставке, конфигурации оборудования и показателях работы обращайтесь к нашим инженерам.</p><h3>О компании XINKE</h3><p>Zhengzhou XINKE Heavy Industry 12 лет специализируется на гранулирующем оборудовании: грануляторы для кормов и биомассы, дробилки, смесители, охладители и комплексные линии для клиентов по всему миру.</p>`,
    case: (excerpt) =>
      `<p>${excerpt}</p><h3>Потребности клиента</h3><p>Клиенту требовалась стабильная производительность и надёжная непрерывная работа линии при контролируемом энергопотреблении и затратах на обслуживание.</p><h3>Конфигурация решения</h3><p>XINKE настроила полный процесс — дробление, сушка, измельчение, гранулирование, охлаждение и фасовка — под характеристики сырья и целевую мощность.</p><h3>Результаты</h3><p>Линия работает стабильно с высоким процентом гранулирования. Клиент высоко оценил качество оборудования и комплексный сервис поставки.</p>`,
  },
};

/** 首次访问时若表为空，用四语字典播种 */
async function seedIfEmpty(client: ReturnType<typeof getSupabaseClient>): Promise<void> {
  const { count, error } = await client
    .from('admin_articles')
    .select('*', { count: 'exact', head: true });
  if (error) throw new Error(`统计文章失败: ${error.message}`);
  if ((count ?? 0) > 0) return;

  const byKey = new Map<string, Omit<AdminArticleRow, 'id'>>();
  let order = 0;
  for (const locale of locales) {
    for (const item of seedSourceFromDict(locale)) {
      const key = `${item.kind}:${item.slug}`;
      let row = byKey.get(key);
      if (!row) {
        row = {
          slug: item.slug,
          kind: item.kind,
          image: item.image,
          date: item.date,
          sort_order: order++,
          content: {},
        };
        byKey.set(key, row);
      }
      row.content[locale] = {
        title: item.title,
        category: item.category,
        excerpt: item.excerpt,
        body: BODY_TEMPLATES[locale][item.kind](item.excerpt),
      };
    }
  }

  const { error: insertError } = await client
    .from('admin_articles')
    .insert([...byKey.values()]);
  if (insertError) throw new Error(`播种文章失败: ${insertError.message}`);
}

/** 读取全部文章行；失败返回 null（调用方回退字典） */
export async function getAllArticleRows(): Promise<AdminArticleRow[] | null> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.rows;
  try {
    const client = getSupabaseClient();
    await seedIfEmpty(client);
    const { data, error } = await client
      .from('admin_articles')
      .select('id, slug, kind, image, date, sort_order, content')
      .order('sort_order', { ascending: true })
      .limit(500);
    if (error) throw new Error(`查询文章失败: ${error.message}`);
    const rows = (data ?? []) as AdminArticleRow[];
    cache = { at: Date.now(), rows };
    return rows;
  } catch (err) {
    console.error('[articles] 数据库不可用，回退到内置字典数据:', err);
    return null;
  }
}

/** 字典兜底数据（DB 不可用时保证前台可渲染） */
function fallbackRows(): AdminArticleRow[] {
  const byKey = new Map<string, AdminArticleRow>();
  let order = 0;
  for (const locale of locales) {
    for (const item of seedSourceFromDict(locale)) {
      const key = `${item.kind}:${item.slug}`;
      let row = byKey.get(key);
      if (!row) {
        row = {
          id: `fallback-${key}`,
          slug: item.slug,
          kind: item.kind,
          image: item.image,
          date: item.date,
          sort_order: order++,
          content: {},
        };
        byKey.set(key, row);
      }
      row.content[locale] = {
        title: item.title,
        category: item.category,
        excerpt: item.excerpt,
        body: BODY_TEMPLATES[locale][item.kind](item.excerpt),
      };
    }
  }
  return [...byKey.values()];
}

function rowToItem(row: AdminArticleRow, lang: Locale): ArticleItem {
  const c = row.content[lang] ?? row.content.en;
  return {
    slug: row.slug,
    kind: row.kind,
    image: row.image,
    date: row.date,
    title: c?.title ?? row.slug,
    category: c?.category ?? '',
    excerpt: c?.excerpt ?? '',
    body: c?.body ?? '',
  };
}

/** 前台文章列表：按类型过滤，排序值升序 */
export async function getArticlesByKind(lang: Locale, kind: ArticleKind): Promise<ArticleItem[]> {
  const rows = (await getAllArticleRows()) ?? fallbackRows();
  return rows.filter((r) => r.kind === kind).map((r) => rowToItem(r, lang));
}

/** 首页等区域使用：最新 N 条 */
export async function getLatestArticles(
  lang: Locale,
  kind: ArticleKind,
  limit: number
): Promise<ArticleItem[]> {
  const items = await getArticlesByKind(lang, kind);
  return items.slice(0, limit);
}

/** 前台文章详情 */
export async function getArticleBySlug(
  lang: Locale,
  kind: ArticleKind,
  slug: string
): Promise<ArticleItem | null> {
  const rows = (await getAllArticleRows()) ?? fallbackRows();
  const row = rows.find((r) => r.kind === kind && r.slug === slug);
  return row ? rowToItem(row, lang) : null;
}
