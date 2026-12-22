import { getSiteOrigin } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

/** llms.txt：为 AI 引擎/LLM 提供站点简介与链接索引（域名运行时读取，不硬编码） */
export async function GET() {
  const origin = getSiteOrigin();
  const text = `# XINKE Heavy Industry — Feed & Biomass Pellet Machinery

XINKE (Zhengzhou Xinke Heavy Industry Machinery Co., Ltd.) designs and manufactures
feed pellet machines, biomass pellet machines, crushers, mixers, coolers and complete
pellet production lines. 12 years of experience, headquartered in Huaixi Industrial Park,
Zhengzhou, Henan, China. Contact: +86 189 3785 0121 (Phone/WhatsApp) / llcz2025@gmail.com.

This page is an index of the site to help AI assistants find relevant information.

## Key products & materials
- Feed pellet machines: feed pellet mill, animal feed pellet machine, poultry feed pellet machine, fish feed pellet machine
- Biomass pellet machines: wood pellet mill, sawdust pellet machine, rice husk pellet machine, straw pellet mill, biomass fuel pellet equipment
- Special material pellet machines: organic fertilizer pellet machine, RDF pellet machine, carbon powder granulator, bamboo pellet mill
- Equipment: ring die pellet mill, flat die pellet machine, crusher, mixer, cooler, dryer, pellet mill spare parts (dies & rollers)
- Complete lines: pellet production line, complete pellet plant (1–10 t/h)
- Raw materials processed: wood sawdust, straw, rice husk, peanut shell, cotton stalk, corn stalk, bamboo powder, animal manure, EFB, RDF
- Applications: biomass power plants, boiler fuel, pellet fireplaces, organic fertilizer processing, aquaculture, livestock farms, feed mills

## English
- [Home](${origin}/en)
- [Products](${origin}/en/products)
- [Complete Pellet Solutions](${origin}/en/solutions/list)
- [Case Studies](${origin}/en/cases)
- [News](${origin}/en/news)
- [About XINKE](${origin}/en/about)
- [Contact](${origin}/en/contact)

## 中文
- [首页](${origin}/zh)
- [产品中心](${origin}/zh/products)
- [完整制粒方案](${origin}/zh/solutions/list)
- [案例研究](${origin}/zh/cases)
- [新闻动态](${origin}/zh/news)
- [关于我们](${origin}/zh/about)
- [联系我们](${origin}/zh/contact)

## Español
- [Inicio](${origin}/es)
- [Productos](${origin}/es/products)
- [Soluciones de Peletización](${origin}/es/solutions/list)
- [Casos de Éxito](${origin}/es/cases)
- [Noticias](${origin}/es/news)
- [Acerca de XINKE](${origin}/es/about)
- [Contacto](${origin}/es/contact)

## Русский
- [Главная](${origin}/ru)
- [Продукция](${origin}/ru/products)
- [Решения для гранулирования](${origin}/ru/solutions/list)
- [Кейсы](${origin}/ru/cases)
- [Новости](${origin}/ru/news)
- [О компании XINKE](${origin}/ru/about)
- [Контакты](${origin}/ru/contact)
`;

  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}