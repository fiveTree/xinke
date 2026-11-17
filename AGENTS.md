# AGENTS.md

## 项目概览

生物质颗粒机制造商 B2B 外贸网站（参考 bisonpelletmachine.com 结构），支持英 / 中 / 西 / 俄四语切换，PC + 移动端自适应。公司为 **郑州新颗重工机械有限公司（XINKE Heavy Industry）**：12 年颗粒设备经验，总部郑州槐西工业园区，产品覆盖饲料/生物质颗粒机、粉碎机、搅拌机、冷却机及成套生产线。公司介绍文案来源于官方产品画册 PDF，四份字典需保持同步。联系方式已确认：电话/WhatsApp `+86 189 3785 0121`，邮箱 `llcz2025@gmail.com`（集中在四份字典的 header.topPhone/topEmail 与 contactCta 中，组件均从字典读取）。

### 版本技术栈

- **Framework**: Next.js 16 (App Router) + 自定义 server.ts
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **包管理**: 仅 pnpm，严禁 npm/yarn

## 构建与测试命令

| 场景 | 命令 |
|------|------|
| 开发 | `pnpm dev`（主仓预览常驻 5000 端口，HMR 自动热更） |
| 构建 | `pnpm build` |
| 静态检查 | `pnpm ts-check` / `pnpm lint` |
| 接口测试 | 一律使用 test_run 工具，禁止 shell curl 绕过 |

## 目录结构

```
src/
├── middleware.ts              # 语言路由重定向（/ → /en，非白名单路径兜底）
├── i18n/
│   ├── config.ts              # locales / defaultLocale / localeHtmlLang
│   ├── index.ts               # getDictionary(locale)，Dictionary 类型以 en 为准
│   └── dictionaries/          # en.ts(主) zh.ts es.ts ru.ts —— 四份结构必须完全一致
├── app/
│   ├── [lang]/                # 所有页面都在动态语言段下，[lang]/layout.tsx 是根布局
│   │   ├── layout.tsx         # <html lang> + Header/Footer + generateStaticParams(4语言)
│   │   ├── page.tsx           # 首页：Hero轮播/实力/关于/热销产品/产品矩阵/解决方案/技术/新闻/表单
│   │   ├── products/page.tsx          # 产品列表：粘性四分类锚点导航 + 分区产品卡（功率/产量徽章）
│   │   ├── products/[slug]/page.tsx   # 产品详情（4语言×35产品静态生成，跨 categories 扁平查找）
│   │   ├── solutions/page.tsx         # 解决方案（工艺流程+原料）
│   │   ├── about/page.tsx             # 关于我们
│   │   ├── news/page.tsx              # 新闻案例
│   │   └── contact/page.tsx           # 联系我们
│   └── api/inquiry/route.ts   # 询盘表单 API：校验 name/email/message，合法邮箱格式
├── components/
│   ├── layout/                # site-header(client) / site-footer / language-switcher
│   ├── home/hero-slider.tsx   # 首页轮播（client，自动播放+手势+箭头+圆点）
│   ├── contact-form.tsx       # 询盘表单（client，POST /api/inquiry）
│   ├── reveal.tsx             # IntersectionObserver 滚动入场动画包装器
│   ├── page-hero.tsx          # 子页面包屑页头
│   └── section-heading.tsx    # eyebrow+title+desc 标题组
└── public/                    # hero-*/material-*/news-*/about-* AI 图 + products/ 37 张 PDF 画册真实产品图
```

### 产品数据结构（重要）

- `dict.products.categories`：4 个分类，顺序固定为 `feed-pellet-machines`（饲料颗粒机）→ `feed-line-equipment`（饲料颗粒生产线设备）→ `biomass-pellet-machines`（生物质颗粒机）→ `biomass-line-equipment`（生物质颗粒生产线设备）。
- 每个分类含 `id/name/shortName/desc/image/items[]`；每个产品含 `slug/name/power/output/desc/features[]/image`。
- 产品图片统一 `/products/xxx.jpg`（来自公司 PDF 画册裁剪，真实机器图，禁止换回 AI 占位图）。
- 参数来源于官方画册文本层（功率/产量已逐一核对），修改时保持四语同步。
- 分类锚点：产品页用 `id={category.id}` + `scroll-margin`，`<html>` 已加 `scroll-smooth`；首页产品卡片与页脚链接到 `/${lang}/products#<category-id>`。

## 核心规范

### 多语言（i18n）

- 新增/修改文案：**必须同步修改 4 份字典**，结构以 `en.ts` 为准（`Dictionary = typeof en`），否则 ts-check 报错。
- 新增语言：在 `config.ts` 的 `locales`/`localeNames`/`localeHtmlLang` 注册 + 新增字典文件并在 `index.ts` 挂载。
- 所有站内链接必须带 `/${lang}` 前缀；`middleware.ts` 负责裸路径重定向。
- 切换语言通过替换 URL 第一段实现（见 `language-switcher.tsx`）。

### 设计规范（详见 DESIGN.md）

- 品牌色：`ocean`（深海青蓝 #0B4A57，取自环模颗粒机机身）/ `crimson`（工业红 #C8102E，取自饲料机/粉碎机机身）/ `paper`（冷调浅灰白 #F4F7F8）/ `ink` / `line` / `sand`，定义于 `globals.css` `@theme`（shadcn 令牌同步映射）。
- 字体：`font-display`=Oswald（标题，大写工业感），`font-sans`=Inter（正文），中文回退 Noto Sans SC。
- 切角工业风：按钮/卡片用 `clip-corner` 工具类；禁止圆角气泡、科技蓝、紫色渐变。
- 动效：滚动入场用 `<Reveal>`，位移+透明度，禁用缩放弹跳。

### 编码规范

- TypeScript strict：禁止隐式 any / as any；组件 props 显式定义 interface。
- 服务端组件默认；交互组件（表单、轮播、菜单）加 `'use client'`。
- Hydration：禁止渲染期 `Date.now()`/`Math.random()`；动态内容 useEffect + useState。
- 图片用 `next/image`，必须 `fill+sizes` 或 `width/height`。

### 已知注意事项

- **`.next/dev/prerender-manifest.json` 并发写损坏**：dev 模式下并发请求未编译路由可能写坏该文件（报错 `Unexpected non-whitespace character after JSON at position 800`）。修复：用 `json.JSONDecoder().raw_decode` 截取首个完整 JSON 重写文件，然后**顺序**预热路由。新增带 generateStaticParams 的路由后建议顺序预热。
- 询盘 API 目前为校验+服务端日志（`[inquiry]` 前缀，见 app.log），未接邮件/CRM；如需对接再引入集成。
