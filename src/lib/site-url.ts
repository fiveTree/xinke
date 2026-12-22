/**
 * 站点绝对 URL 与全局 SEO 常量。
 * 域名一律从环境变量 COZE_PROJECT_DOMAIN_DEFAULT 读取（严禁硬编码），
 * 该变量含协议前缀，例如 https://demo.dev.coze.site。
 */

export function getSiteOrigin(): string {
  const v = process.env.COZE_PROJECT_DOMAIN_DEFAULT;
  if (v) return v.startsWith('http') ? v.replace(/\/+$/, '') : `https://${v}`;
  return 'https://example.com';
}

export function absUrl(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${getSiteOrigin()}${p}`;
}

/** 品牌与公司常量（品牌信息不随语言变化） */
export const BRAND = {
  companyName: 'Zhengzhou Xinke Heavy Industry Machinery Co., Ltd.',
  brandName: 'XINKE Heavy Industry',
  siteName: 'XINKE',
  sameAs: [] as string[],
};

/** 四语 hreflang 映射：path 为不含语言前缀的路径（如 /products），返回 Record<locale, url> */
export function localizedUrls(path: string, origin = getSiteOrigin()): Record<string, string> {
  return {
    en: `${origin}/en${path}`,
    zh: `${origin}/zh${path}`,
    es: `${origin}/es${path}`,
    ru: `${origin}/ru${path}`,
    'x-default': `${origin}/en${path}`,
  };
}