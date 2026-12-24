import { getSupabaseClient } from '@/storage/database/supabase-client';

/**
 * 站点级配置（key-value），后台「系统设置」维护。
 * DB 优先 + 默认值兜底，30s 缓存；改配置后调用 invalidateSiteConfigCache() 清缓存。
 *
 * 当前键：
 * - inquiry_notify_emails: string[]  询盘提醒收件人（多个邮箱）
 * - inquiry_receipt_enabled: boolean 是否向客户发送回执邮件
 * - inquiry_receipt_text: string     回执正文模板（{customerName} 等占位符被替换）
 * - home_video_id: string            首页工厂视频的 YouTube 视频 ID
 * - home_video_channel: string       首页视频区「更多视频」按钮指向的 YouTube 频道地址
 * - home_video_enabled: boolean      是否在首页显示工厂视频区块
 */

export interface HomeVideoConfig {
  videoId: string;
  channel: string;
  enabled: boolean;
}

export interface SiteConfig {
  inquiry_notify_emails: string[];
  inquiry_receipt_enabled: boolean;
  inquiry_receipt_text: string;
  home_video_id: string;
  home_video_channel: string;
  home_video_enabled: boolean;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  inquiry_notify_emails: ['llcz2025@gmail.com'],
  inquiry_receipt_enabled: true,
  inquiry_receipt_text: '',
  home_video_id: 'Pw_8uw2k56c',
  home_video_channel: 'https://www.youtube.com/@PelletMachineManufacturer',
  home_video_enabled: true,
};

const VALID_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** YouTube 视频 ID：11 位或 1-2 段 base64 风格字符（shorts/标准视频均可） */
const YT_ID_RE = /^[A-Za-z0-9_-]{4,64}$/;

let configCache: { time: number; value: SiteConfig | null } | null = null;
const CONFIG_CACHE_TTL = 30_000;

export function invalidateSiteConfigCache(): void {
  configCache = null;
}

function sanitizeEmails(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((it) => (typeof it === 'string' ? it.trim() : ''))
    .filter((it) => VALID_EMAIL_RE.test(it))
    .slice(0, 10);
}

function sanitizeYtId(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_SITE_CONFIG.home_video_id;
  const id = raw.trim().split(/[/?&=]/).pop() ?? '';
  return YT_ID_RE.test(id) ? id : DEFAULT_SITE_CONFIG.home_video_id;
}

function sanitizeChannelUrl(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_SITE_CONFIG.home_video_channel;
  const url = raw.trim();
  if (!url) return DEFAULT_SITE_CONFIG.home_video_channel;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return DEFAULT_SITE_CONFIG.home_video_channel;
    }
    return url.slice(0, 500);
  } catch {
    return DEFAULT_SITE_CONFIG.home_video_channel;
  }
}

/** 合并 DB 配置与默认值，逐键容错（类型/非法值一律回落默认） */
function mergeConfig(dbRaw: Record<string, unknown>): SiteConfig {
  const emails = sanitizeEmails(dbRaw.inquiry_notify_emails);
  const receiptEnabled = typeof dbRaw.inquiry_receipt_enabled === 'boolean'
    ? dbRaw.inquiry_receipt_enabled
    : DEFAULT_SITE_CONFIG.inquiry_receipt_enabled;
  const receiptText = typeof dbRaw.inquiry_receipt_text === 'string'
    ? dbRaw.inquiry_receipt_text.trim().slice(0, 2000)
    : DEFAULT_SITE_CONFIG.inquiry_receipt_text;
  const homeVideoEnabled = typeof dbRaw.home_video_enabled === 'boolean'
    ? dbRaw.home_video_enabled
    : DEFAULT_SITE_CONFIG.home_video_enabled;

  return {
    inquiry_notify_emails: emails.length > 0 ? emails : DEFAULT_SITE_CONFIG.inquiry_notify_emails,
    inquiry_receipt_enabled: receiptEnabled,
    inquiry_receipt_text: receiptText,
    home_video_id: sanitizeYtId(dbRaw.home_video_id),
    home_video_channel: sanitizeChannelUrl(dbRaw.home_video_channel),
    home_video_enabled: homeVideoEnabled,
  };
}

/** 当前完整配置（DB + 默认值合并）；DB 不可用/表不存在时回落默认值 */
export async function getSiteConfig(): Promise<SiteConfig> {
  if (configCache && Date.now() - configCache.time < CONFIG_CACHE_TTL && configCache.value) {
    return configCache.value;
  }

  const client = getSupabaseClient();
  try {
    const { data, error } = await client.from('site_config').select('key, value');
    if (error) throw new Error(error.message);
    const dbRaw: Record<string, unknown> = {};
    for (const row of data ?? []) dbRaw[row.key as string] = row.value;
    const merged = mergeConfig(dbRaw);
    configCache = { time: Date.now(), value: merged };
    return merged;
  } catch (err) {
    console.error('[site-config] getSiteConfig fallback to default:', err);
    const fallback = mergeConfig({});
    configCache = { time: Date.now(), value: fallback };
    return fallback;
  }
}

/** 更新配置（仅允许白名单键），逐键 upsert；DB 不可用时抛错由调用方兜底 */
export async function updateSiteConfig(patch: Partial<SiteConfig>): Promise<SiteConfig> {
  const allowed: Record<string, unknown> = {};
  if (patch.inquiry_notify_emails !== undefined) {
    const emails = sanitizeEmails(patch.inquiry_notify_emails);
    if (emails.length === 0) throw new Error('至少需要 1 个有效的提醒邮箱');
    allowed.inquiry_notify_emails = emails;
  }
  if (patch.inquiry_receipt_enabled !== undefined) {
    allowed.inquiry_receipt_enabled = Boolean(patch.inquiry_receipt_enabled);
  }
  if (patch.inquiry_receipt_text !== undefined) {
    allowed.inquiry_receipt_text = String(patch.inquiry_receipt_text).trim().slice(0, 2000);
  }
  if (patch.home_video_id !== undefined) {
    const id = sanitizeYtId(patch.home_video_id);
    if (!YT_ID_RE.test(id)) throw new Error('YouTube 视频 ID 格式不正确');
    allowed.home_video_id = id;
  }
  if (patch.home_video_channel !== undefined) {
    allowed.home_video_channel = sanitizeChannelUrl(patch.home_video_channel);
  }
  if (patch.home_video_enabled !== undefined) {
    allowed.home_video_enabled = Boolean(patch.home_video_enabled);
  }

  const client = getSupabaseClient();
  for (const [key, value] of Object.entries(allowed)) {
    const { error } = await client.from('site_config').upsert(
      { key, value, updated_at: new Date().toISOString() },
      { onConflict: 'key' },
    );
    if (error) throw new Error(`${key} 保存失败: ${error.message}`);
  }

  invalidateSiteConfigCache();
  return getSiteConfig();
}