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
  sameAs: [
    // 官方社媒 + 第三方平台已核验的公司档案（GEO E-E-A-T 信号，真实存在，勿删）
    'https://www.linkedin.cn/incareer/company/xinke-heavy-industry', // LinkedIn 领英公司页（公司简介，用户确认）
    'https://www.youtube.com/@PelletMachineManufacturer', // YouTube 官方频道（工厂实拍短视频，用户确认）
    'https://www.made-in-china.com/showroom/dfbfd7974bf83117/', // Made-in-China 商铺（Zhengzhou Xinke Heavy Industry Machinery Co., Ltd，画册简介一致）
    'https://m.qixin.com/company/bcb6d8d3-2e78-4562-a222-049e97d13e10', // 启信宝-郑州新颗重工机械有限公司
    'https://m.zhipin.com/companys/d5cc4dde49efd9141Hxy3ti_EFo~.html', // BOSS直聘-公司主页
    'https://m.qcc.com/firm/71b88247f645983d646168713595e69a.html', // 企查查-郑州新颗重工机械有限公司（公司主页）
    'https://m.tianyancha.com/spatent/5730456274-5d79', // 天眼查-生物质颗粒机外观专利
  ] as string[],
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