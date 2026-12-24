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
| 构建 | `pnpm build`（标准 `next build`；Vercel 部署直接复用此命令，不用 `scripts/build.sh`——后者仅供沙箱 .coze 部署） |
| 静态检查 | `pnpm ts-check` / `pnpm lint` |
| 接口测试 | 一律使用 test_run 工具，禁止 shell curl 绕过 |

## 交付与远程推送（CRITICAL）

- **done 工具只做本地提交（git commit），不会自动执行 git push**。交付流程必须显式推送并核对，禁止在未真正推送时对外称「已推送远程」。
- **交付推送标准流程**（每次代码改动交付时强制执行）：
  1. 代码改动完成 → `done` 提交（生成本地 commit）
  2. 显式执行 `git push origin main`
  3. 执行 `git status -sb` 核对：必须显示 `## main...origin/main`（无 `ahead`/`behind`），或 `git log --oneline origin/main -1` 与本地最新 commit 一致
  4. 仅在确认上述同步后才可在总结中写「已推送远程仓库」；若未推送或推送失败，如实写「已提交本地，待推送」，并说明原因
- 历史教训：曾多次把「已提交」误述为「已推送」，导致远程实际落后本地却被用户追问才补推——杜绝再犯。
- **SSH 推送故障排查流程（CRITICAL）**——沙箱重建后推送报错时按此执行，不用临时排查：
  - **触发信号**（任一并列）：`error: cannot run ssh: No such file or directory` / `fatal: unable to fork` / `Could not open a connection to your authentication agent` / `Load key ... Permission denied` / `Host key verification failed`
  - **Step 1 诊断**：`which ssh && ls ~/.ssh/` —— 判断缺失项。沙箱重建后通常 **ssh 二进制** 与 **~/.ssh 密钥目录** 一并丢失；项目根目录 `.deploy/ssh/` 下保存着不入 git 的部署密钥 `xinke-git-sync`（.pub 为公钥，GitHub 上已登记，无需重新添加）。
  - **Step 2 恢复**（按序执行，缺什么补什么）：
    1. 安装 ssh 二进制：`apt-get install -y openssh-client`（无 ssh-keygen 不影响推送，脚本结尾报 command not found 可忽略）
    2. 恢复密钥与 SSH config：`bash scripts/restore-ssh.sh`（脚本会把 `.deploy/ssh/` 密钥拷贝至 `~/.ssh/` 并写入 `~/.ssh/config`：Host github.com + IdentityFile + StrictHostKeyChecking accept-new）
  - **Step 3 检查 remote 协议**：`git remote -v` 必须为 `git@github.com:fiveTree/xinke.git`（SSH）。若被写成 `https://github.com/...`，改回：`git remote set-url origin git@github.com:fiveTree/xinke.git`。SSH 密钥推送是主力通道；HTTPS + `GIT_ASKPASS`（读取沙箱 GitHub 集成 token）仅作备用，集成 token 端点异常时返回 500 不可用，不应依赖。
  - **Step 4 推送并核对**：`git push origin main` 后执行 `git status -sb`，确认显示 `## main...origin/main`（无 ahead/behind）才算同步成功；任何一步失败都如实向用户说明现状（本地已提交、远程待推送），禁止谎称已推送。
  - **防回归**：`.deploy/ssh/` 与 `scripts/restore-ssh.sh` 是本流程的根基，不要删除/修改；两者不入 git（.deploy 已被 ignore），沙箱重建丢失 ~/.ssh 后靠它们恢复，无需重新生成密钥。
- **SSH 推送恢复流程（简版，已并入上方完整流程）**：`apt-get install -y openssh-client` → `bash scripts/restore-ssh.sh` → `git push origin main` → `git status -sb` 核对。

## 目录结构

```
src/
├── middleware.ts              # 语言路由：裸路径按浏览器语言/目标地国家智能重定向（匹配不到回退 /en，非白名单路径兜底）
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
│   │   ├── solutions/page.tsx         # 解决方案概览：工艺流程 + 两张方案分类卡（动物饲料/生物质固废）→ /solutions/list#锚点
│   │   ├── solutions/list/page.tsx        # 方案列表（force-dynamic）：粘性分类锚点导航 + 两分类方案卡（图/名称/适配场景/查看详情）
│   │   ├── solutions/detail/[slug]/page.tsx # 方案详情（force-dynamic）：主图 + 适配场景 + 富文本正文 + CTA（/contact?product=方案名）
│   │   ├── about/page.tsx             # 关于我们
│   │   ├── news/page.tsx + news/[slug]/page.tsx      # 新闻列表 + 详情（force-dynamic，接 articles-store）
│   │   └── cases/page.tsx + cases/[slug]/page.tsx    # 案例研究列表 + 详情（同上，kind=case）
│   │   └── contact/page.tsx           # 联系我们
│   ├── admin/                 # 管理后台（独立于 [lang]，自带根布局，middleware 已放行）
│   │   ├── layout.tsx         # 独立根布局（html/body，不含营销站 Header/Footer）
│   │   ├── login/page.tsx     # 登录页
│   │   └── (panel)/           # 受保护路由组：layout 校验会话 Cookie，未登录跳 /admin/login
│   │       ├── page.tsx       # 仪表盘（产品/询盘统计+最新询盘）
│   │       ├── products/      # 产品管理：列表 + new + edit?id=xx 编辑（不用 [id] 动态段，避开部署丢 chunk 问题）
│   │       ├── solutions/     # 方案管理：列表 + new + edit?id=xx（同产品查询参数模式；表单含四语 Tab + 富文本编辑器）
│   │       ├── news/          # 新闻管理：列表 + new + edit?id=xx（kind=news）
│   │       ├── cases/         # 案例研究管理：同上（kind=case），与新闻共用 articles API/表单
│   │       └── inquiries/     # 询盘管理：已读/删除
│   └── api/
│       ├── inquiry/route.ts           # 询盘表单：校验后写入 inquiries 表（失败保留日志兜底）
│       └── admin/                     # 管理端 API（全部需 isAdminRequest 鉴权）
│           ├── login|logout/          # 登录签发 HMAC 会话 Cookie / 登出清除
│           ├── products/ + [id]/      # 产品 CRUD（POST 创建 / PUT 更新 / DELETE 删除）
│           ├── solutions/ + [id]/     # 方案 CRUD（同产品结构）
│           ├── articles/ + [id]/      # 文章 CRUD（kind=news|case 区分新闻/案例，GET 支持 ?kind= 过滤）
│           └── inquiries/ + [id]/     # 询盘列表 / PATCH 已读 / DELETE
├── lib/
│   ├── admin-auth.ts          # 账号密码校验 + HMAC 签名会话（7天），密钥可用 ADMIN_SECRET 覆盖
│   ├── product-validation.ts  # 产品请求体校验（slug/分类/四语内容清洗）
│   └── products-store.ts      # 产品数据层：DB 优先 + 字典兜底 + 懒播种 + 30s 缓存
│   ├── solutions-store.ts     # 方案数据层：同产品模式（懒播种 16 条：10 动物 + 6 原料；BODY_TEMPLATES 四语富文本种子正文）
│   ├── solution-validation.ts # 方案请求体校验 + sanitizeHtml 富文本消毒（去 script/事件属性/javascript:）
│   ├── articles-store.ts      # 新闻/案例数据层：admin_articles 表按 kind 区分，DB 优先 + 懒播种 5 条（3 新闻 + 2 案例取自字典 Case Studies 分类）+ 30s 缓存
│   ├── article-validation.ts  # 文章请求体校验（slug/kind/date/四语 content），消毒复用 solution-validation.sanitizeHtml
├── storage/database/
│   ├── supabase-client.ts     # Supabase 客户端模板（service_role_key，绕过 RLS）
│   └── shared/schema.ts       # Drizzle 表定义（改表后执行 coze-coding-ai db upgrade）
├── components/
│   ├── layout/                # site-header(client) / site-footer / language-switcher
│   ├── home/hero-slider.tsx   # 首页轮播（client，自动播放+手势+箭头+圆点）
│   ├── admin/                 # 后台组件：admin-shell / login-form / product-form / inquiry-table / delete-product-button
│   ├── contact-form.tsx       # 询盘表单（client，POST /api/inquiry）
│   ├── reveal.tsx             # IntersectionObserver 滚动入场动画包装器
│   ├── page-hero.tsx          # 子页面包屑页头
│   └── section-heading.tsx    # eyebrow+title+desc 标题组
└── public/                    # hero-*/material-*/news-*/about-* AI 图 + products/ 37 张 PDF 画册真实产品图
```

### 管理后台（重要）

- **入口**：`/admin`（如 `https://<域名>/admin`），登录页 `/admin/login`；默认账号 `18937850121`，密码 `nancy0121`（首次访问 `admin_users` 表为空时自动播种，登录后可在后台新增/删除账号）。
- **账号管理**：`admin_users` 表（id / username unique / password_hash / created_at，RLS 已启用无 policy）。密码用 `crypto.scryptSync` 加盐哈希存储（`salt:hash`），绝不落库明文；`lib/users-store.ts` 提供列表/新增/删除/校验（DB 不可用时登录一律 fail-closed，防被删账号在 DB 故障时复活）。会话 Cookie（`xk_admin_session`）为 `{exp}.{usernameBase64url}.{sig}` 三段式，签名载荷携带用户名，`verifySessionToken` 返回用户名；`/api/admin/users`（GET/POST）+ `[id]`（DELETE 禁止删除当前登录账号）。后台页面 `/admin/users`（UsersManager），导航含「账号管理」。
- **系统设置（询盘邮件提醒 + 首页工厂视频）**：`site_config` 表（key varchar PK / value jsonb / updated_at，RLS 已启用无 policy）。后台 `/admin/settings`（SettingsForm）维护五个键——`inquiry_notify_emails`（string[] 多收件人，默认 `llcz2025@gmail.com`）、`inquiry_receipt_enabled`（boolean 客户回执开关）、`inquiry_receipt_text`（string 回执模板，`{customerName}` 占位）、`home_video_id`（string 首页工厂视频的 YouTube 视频 ID，默认 `Pw_8uw2k56c`）、`home_video_channel`（string 视频区「更多视频」按钮频道地址，默认 `https://www.youtube.com/@PelletMachineManufacturer`）、`home_video_enabled`（boolean 首页视频区块开关，默认 true）。数据经 `lib/site-config.ts`（DB 优先 + 默认值兜底 + 30s 缓存，改后 `invalidateSiteConfigCache()`）。管理 API `/api/admin/settings`：GET 读配置 / PUT 更新（白名单键 + 邮箱校验）/ POST `{email}` 发测试邮件。邮件发送在 `lib/inquiry-mail.ts`，走 Resend REST（`fetch https://api.resend.com/emails`），环境变量 `RESEND_API_KEY`（必填，未配置时静默跳过、仅日志）、`RESEND_FROM_EMAIL`（选填，默认 `inquiry@xinkepelletmill.com`，须在 Resend 验证该域名）。发送时机：`/api/inquiry` 入库后 `after()` 异步调用 `notifyInquiry`（提醒管理员 + 客户回执），邮件失败不影响询盘入库。首页视频区在 `[lang]/page.tsx` 读取 `getSiteConfig()` 条件渲染（`home_video_enabled && home_video_id` 非空）。
- **会话**：登录签发 HMAC-SHA256 签名 Cookie（`xk_admin_session`，httpOnly，7 天）；`(panel)/layout.tsx` 与所有 `/api/admin/*` 均校验。
- **数据存储**：Supabase（Postgres）。`admin_products` 表存产品（`content` JSONB 含 en/zh/es/ru 四语），`inquiries` 表存询盘；RLS 已启用、无 policy，后端 service_role_key 绕过。`src/storage/database/supabase-client.ts` 支持两套环境变量命名（`SUPABASE_URL/ANON_KEY/SERVICE_ROLE_KEY` 优先，`COZE_SUPABASE_*` 兜底），Vercel 生产用前者，沙箱开发用后者。
- **数据流**：前台产品中心（列表+详情）经 `lib/products-store.ts` 读 DB；表为空时自动从四份字典播种；DB 不可用时回退字典。后台增删改后 `invalidateProductsCache()` 清缓存，前台实时生效。
- **解决方案 CMS**：`admin_solutions` 表（slug unique / category_id∈{animal-feed,biomass} / image / sort_order / content JSONB 四语 {name, scenario, body 富文本HTML}）。前台 `/solutions` 概览（两张分类卡）→ `/solutions/list`（两分类锚点分区）→ `/solutions/detail/[slug]`（富文本正文），数据经 `lib/solutions-store.ts`（DB 优先 + 懒播种 16 条：10 动物 slug 同 animals 图名 + 6 原料 slug 剥除 material- 前缀；正文种子为 BODY_TEMPLATES 四语模板）。后台 `/admin/solutions`（列表/new/edit?id=，复用上传接口；富文本编辑器 `components/admin/rich-text-editor.tsx`，contentEditable+execCommand）。后台增删改后 `invalidateSolutionsCache()` 清缓存。
- **新闻/案例 CMS**：`admin_articles` 表（(kind,slug) 联合唯一 / kind∈{news,case} / image / date / sort_order / content JSONB 四语 {title, category, excerpt, body 富文本HTML}）。前台 `/news` 与 `/cases` 列表（ArticleCard）→ `/news/[slug]` 与 `/cases/[slug]` 详情（ArticleDetail：标题/分类徽章/日期/主图/富文本正文/CTA），首页新闻区取 `getLatestArticles(lang,'news',3)`。数据经 `lib/articles-store.ts`（同方案模式，空表懒播种 3 新闻 + 2 案例）。后台 `/admin/news` 与 `/admin/cases` 两个菜单，共用 `article-form.tsx`（四语 Tab + 富文本）/`article-list.tsx`/`edit-article-page.tsx`。
- **改表流程**：改 `schema.ts` → `coze-coding-ai db upgrade`。⚠️ **新增表时不要先跑 `db generate-models`**：它会从远端回写覆盖 `schema.ts`，把尚未推库的新表定义冲掉，且生成语法损坏的 `.default(')`（引号未闭合）；仅当需要同步远端既有表结构到代码时才用它，用后必须人工检查修复。
- ⚠️ **`db upgrade`（drizzle-kit push --force）有交互提示且可能静默跳表**：新增表时若输出只有「Database schema updated successfully」而无任何 diff 说明，很可能表没建出来（`关注重复唯一约束名告警`）。此时用 `coze-coding-ai db upgrade -v` 看真实 diff；仍缺失则从项目环境变量取 `PGDATABASE_URL`（`coze_workload_identity`）直连 pg 手工建表（DDL 与 schema.ts 定义一致，开启 `ENABLE ROW LEVEL SECURITY`），并执行 `NOTIFY pgrst, 'reload schema'` 刷新 PostgREST 缓存后接口才能查到该表（`Could not find the table ... in the schema cache` 即缓存未刷新）。

### 产品图片上传

- 后台产品表单支持上传图片：`POST /api/admin/upload`（需登录，限 JPG/PNG/WebP ≤5MB）→ 对象存储，返回 `/api/images/<key>` 永久路径写入产品 image 字段；`GET /api/images/[...key]` 负责读图（长缓存）。DB 只存该路径不存签名 URL（签名会过期）。
- **对象存储双模式**（`src/lib/object-storage.ts`）：配置 `R2_ENDPOINT_URL/R2_BUCKET_NAME/R2_ACCESS_KEY_ID/R2_SECRET_ACCESS_KEY` 时走 Cloudflare R2（Vercel 生产路径，S3 兼容、forcePathStyle）；未配置时回退 `coze-coding-dev-sdk` 的 COZE 对象存储（沙箱路径，accessKey/secretKey 为空串由运行时注入）。两个上传/读图接口均按此分流。
- 表单内标注推荐尺寸：正方形 800×800 px 及以上白底产品图。
### 产品数据结构（重要）

- **运行时数据在数据库**：前台产品中心读取 `admin_products` 表（见"管理后台"章节）；字典 `dict.products.categories` 仍提供分类元数据（名称/描述/封面图）与播种默认值。
- `dict.products.categories`：4 个分类，顺序固定为 `feed-pellet-machines`（饲料颗粒机）→ `feed-line-equipment`（饲料颗粒生产线设备）→ `biomass-pellet-machines`（生物质颗粒机）→ `biomass-line-equipment`（生物质颗粒生产线设备）。
- 每个分类含 `id/name/shortName/desc/image/items[]`；每个产品含 `slug/name/power/output/desc/features[]/image`。
- 产品图片统一 `/products/xxx.jpg`（来自公司 PDF 画册裁剪，真实机器图，禁止换回 AI 占位图）。
- 参数来源：颗粒机主机的功率/产量来自官方画册文本层（已逐一核对）；生产线配套设备（粉碎机/搅拌机/冷却器/输送机/烘干机等 18 款）的参数与核心特点参考行业通用型号（SKLN 逆流冷却器、TMR 搅拌机、综合破碎机等）联网核实后补充，数值为区间形式（如 15~37 kW）。修改时保持四语同步。
- 分类锚点：产品页用 `id={category.id}` + `scroll-margin`，`<html>` 已加 `scroll-smooth`；首页产品卡片与页脚链接到 `/${lang}/products#<category-id>`。

## 核心规范

### 多语言（i18n）

- 新增/修改文案：**必须同步修改 4 份字典**，结构以 `en.ts` 为准（`Dictionary = typeof en`），否则 ts-check 报错。
- 新增语言：在 `config.ts` 的 `locales`/`localeNames`/`localeHtmlLang` 注册 + 新增字典文件并在 `index.ts` 挂载。
- 所有站内链接必须带 `/${lang}` 前缀；`middleware.ts` 负责裸路径智能重定向：按访客 Accept-Language（zh/es/ru/en 前缀匹配）优先、其次 `x-vercel-ip-country` 目标地国家（中文/西语/俄语国家区映射），均匹配不到回退 `defaultLocale='en'`。
- 切换语言通过替换 URL 第一段实现（见 `language-switcher.tsx`）。

### 设计规范（详见 DESIGN.md）

- 品牌色：`pine`（松绿 #18614D，取自品牌 Logo 底色）/ `amber`（琥珀金 #E8A319，丰收金，强调色）/ `paper`（冷调浅灰白 #F4F7F3）/ `ink` / `line` / `sand`，定义于 `globals.css` `@theme`（shadcn 令牌同步映射）。浅色底强调文字用 `amber-dark`（#B97E0F），主 CTA 为 `bg-amber text-pine-deep`，删除/错误语义保留 red-600/700。
- 品牌标识：Logo 源图为深绿底白 K 徽章，`public/logo-mark.png`（透明底白标）用于页头/页脚，`public/logo.png` 兼作 favicon（`src/app/icon.png`）；文字标 `XINKE` 中 `KE` 用 amber 点亮。
- 字体：`font-display`=Oswald（标题，大写工业感），`font-sans`=Inter（正文），中文回退 Noto Sans SC。
- 切角工业风：按钮/卡片用 `clip-corner` 工具类；禁止圆角气泡、科技蓝、紫色渐变。
- 动效：滚动入场用 `<Reveal>`，位移+透明度，禁用缩放弹跳。

### 编码规范

- TypeScript strict：禁止隐式 any / as any；组件 props 显式定义 interface。
- 服务端组件默认；交互组件（表单、轮播、菜单）加 `'use client'`。
- Hydration：禁止渲染期 `Date.now()`/`Math.random()`；动态内容 useEffect + useState。
- 图片用 `next/image`，必须 `fill+sizes` 或 `width/height`。

### SEO/GEO（搜索与 AI 命中性，已完成第一轮）

- **域名规范（CRITICAL）**：任何对外绝对 URL（canonical/hreflang/sitemap/robots/llms.txt/JSON-LD/OG）**禁止硬编码域名**，统一从 `src/lib/site-url.ts` 读取：`getSiteOrigin()`（读 `COZE_PROJECT_DOMAIN_DEFAULT`，兼容带/不带协议，回退 example.com）、`absUrl(path)`、`localizedUrls(path)`（返回 en/zh/es/ru/x-default 四语映射）、`BRAND`（公司名/站点名/sameAs）。
- **sitemap**：`src/app/sitemap.ts`（force-dynamic）动态生成——四语 × 全部静态路径 + `getCategories('en')` 产品 slug + `getAllSolutionRows()` 方案 slug + `getAllArticleRows()` 文章 slug（kind=case→cases 否则 news）；优先级首页 1 / 产品 0.9 / 方案 0.8 / 文章 0.6。新增页面/数据后自动覆盖，无需手改。
- **robots**：`src/app/robots.ts` 禁止 `/api/ /admin/ /_next/ /static/`，引用 `${getSiteOrigin()}/sitemap.xml`。
- **JSON-LD 结构化数据**：根布局（`[lang]/layout.tsx`）注入 Organization（公司名/URL/logo/联系方式/地址 Huaixi Industrial Park Zhengzhou/sameAs）；产品详情注入 Product + BreadcrumbList；方案/新闻/案例详情注入 BreadcrumbList。新增详情页需按此模式补 JSON-LD。
- **页面级 metadata**：每个页面（或路由段 fillMetadata）必须提供独立 title/description + canonical/languages（四语 hreflang）+ OG 图。列表页默认 OG 图 `public/og-cover.jpg`（1200×630 品牌风）；产品/文章详情 OG 用自己的图，用 `absUrl()` 转绝对地址。列表页 title 用原文案标题 + `| XINKE`。
- **llms.txt（AI 索引）**：`src/app/llms.txt/route.ts`（force-dynamic，text/plain）——站点简介 + 核心产品/原料/应用词目录 + 四语核心链接，域名运行时读取。改动导航/文案后同步更新此文件。
- **核心关键词布局（已完成）**：四语字典新增 `seo` 节点——`keywords[]`（品类核心词：饲料/生物质/特殊材料颗粒机 + 生产线 + 采购意图词，四语各一组）与 `faq[]`（5 条 Q&A：厂家/原料/生产线/报价/定制）。落地位置：
  - 所有 page 的 generateMetadata 输出 `keywords: dict.seo.keywords`（meta keywords）
  - 首页注入 FAQPage JSON-LD（来自 `dict.seo.faq`，四语自动对应）
  - 产品详情页 title 公式=`${name} ${power} - ${category.name} Manufacturer | XINKE`（型号/产能+设备类型+Manufacturer），Product JSON-LD 含 manufacturer + additionalProperty（Power/Output）
  - 首页/列表页 meta.title/description 均已融入核心词（如 zh：河南饲料颗粒机、生物质颗粒机生产厂家）
- **GEO 第二轮（进行中）**：FAQPage 已扩充至 10 条并下沉到产品/方案/首页可见区块；剩余：Google Business Profile / 外链等站外信号（需用户确认正式域名）。
- **P1 站内深度优化（已完成，正式域名定稿后实施）**：
  - **faq 扩充**：`seo.faq` 由 5 条扩至 10 条（新增 OEM/ODM 定制、交期/运输、质保/售后、功率选型、维护保养五类高频买家问题），四语同步。
  - **FAQ 下沉（页面可见区块 + 对应 FAQPage JSON-LD，避免只有 JSON-LD 无可见文本被判隐藏）**：
    - 首页：`homeFaqTitle` + `dict.seo.faq` 10 条卡片式可见 FAQ（Contact CTA 前）。
    - 产品详情页：`seo.productFaqs`（4 条，含 `{product}` 占位符在渲染时替换为产品名）+ `productFaqTitle`。
    - 方案详情页：`seo.solutionFaqs`（4 条通用方案问答）+ `solutionFaqTitle`。
  - **站内搜索页**：`/[lang]/search`（force-dynamic + robots noindex + canonical/languages）——`SearchForm`（client，components/search-form.tsx）提交 `?q=`，服务端用 `getCategories/getSolutionsByCategory/getArticlesByKind` 对产品/方案/文章做 `name/desc/title/excerpt` 模糊匹配，分组渲染。
  - **WebSite 结构化数据**：`[lang]/layout.tsx` 注入 WebSite（`potentialAction: SearchAction` target 指向 `/{lang}/search?q={search_term_string}`，与实际搜索页对应）。
  - **产品详情规格表**：技术规格 `dl` 增加 Category 行（四语 `categoryLabel`），表格信息利于 AI 搜索摘要命中。改动导航/文案后同步更新 llms.txt。

### 已知注意事项

- **`.next/dev/prerender-manifest.json` 并发写损坏**：dev 模式下并发请求未编译路由可能写坏该文件（报错 `Unexpected non-whitespace character after JSON at position 800`）。修复：用 `json.JSONDecoder().raw_decode` 截取首个完整 JSON 重写文件，然后**顺序**预热路由。新增带 generateStaticParams 的路由后建议顺序预热。
- 询盘 API 校验后写入 `inquiries` 表（后台可管理）；DB 写入失败时完整内容保留在服务端日志（`[inquiry]` 前缀，见 app.log）兜底。未接邮件通知；如需对接再引入集成。
- 后台登录态为自定义 HMAC Cookie，不是 Supabase Auth；改密码请改 `lib/admin-auth.ts` 中常量。
- **会话 Cookie 必须区分协议下发**（`lib/admin-auth.ts#getSessionCookieOptions`）：公网/HTTPS（Host 非 localhost 或 x-forwarded-proto=https）→ `Secure + SameSite=None + Partitioned`（CHIPS），否则预览 iframe（第三方上下文）中浏览器拒存 Cookie，表现为"登录成功但跳回登录页"；HTTP localhost → `SameSite=Lax`（SameSite=None 无 Secure 会被拒）。登出清除须用相同属性。
- **后台产品编辑页固定使用 `/admin/products/edit?id=xx` 查询参数形式**：`admin/(panel)/products/[id]` 动态路由的页面 chunk 在生产部署中两次丢失（路径同时含圆括号路由组与方括号动态段），已弃用该目录，不要恢复。
- **服务端页面禁止调用 client 模块的普通导出函数**：`'use client'` 表单组件（product-form / solution-form / article-form）内不得导出供服务端页面调用的普通函数（会报 `Attempted to call xxx() from the server but xxx is on the client`，页面 500）。三个表单的初始值工厂统一放在非 client 模块 `components/admin/form-initials.ts`（emptyInitial / emptySolutionInitial / emptyArticleInitial），新增页从这里导入；类型（type-only）从 client 模块导入是安全的。
- **后台登录/登出后的跳转禁止用 router.push**：未登录时 `/admin` 的 307 重定向结果会残留于客户端路由缓存，导致登录后 push 命中缓存被拉回登录页；必须用 `window.location.assign` 整页跳转。
