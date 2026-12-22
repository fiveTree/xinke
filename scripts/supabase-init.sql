-- ============================================================
-- XINKE 外贸站 Supabase 建表脚本（对应 src/storage/database/shared/schema.ts）
-- 使用方式：Supabase Dashboard → SQL Editor → New query → 粘贴全部执行
-- 执行后：表空时前台首次访问会自动播种（35 产品 / 16 方案 / 3 新闻 / 2 案例 / 默认管理员）
-- ============================================================

create extension if not exists pgcrypto;

-- 健康检查表
create table if not exists health_check (
  id serial not null,
  updated_at timestamptz default now()
);

-- 产品表（content JSONB 含 en/zh/es/ru 四语）
create table if not exists admin_products (
  id varchar(36) primary key default gen_random_uuid(),
  slug varchar(128) not null unique,
  category_id varchar(64) not null,
  image varchar(512) not null default '',
  sort_order integer not null default 0,
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists admin_products_category_id_idx on admin_products(category_id);
create index if not exists admin_products_sort_order_idx on admin_products(sort_order);

-- 解决方案表
create table if not exists admin_solutions (
  id varchar(36) primary key default gen_random_uuid(),
  slug varchar(128) not null unique,
  category_id varchar(64) not null,
  image varchar(512) not null default '',
  sort_order integer not null default 0,
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists admin_solutions_category_id_idx on admin_solutions(category_id);
create index if not exists admin_solutions_sort_order_idx on admin_solutions(sort_order);

-- 文章表（新闻 + 案例共用，kind 区分）
create table if not exists admin_articles (
  id varchar(36) primary key default gen_random_uuid(),
  slug varchar(128) not null,
  kind varchar(16) not null,
  image varchar(512) not null default '',
  date varchar(16) not null default '',
  sort_order integer not null default 0,
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists admin_articles_kind_idx on admin_articles(kind);
create index if not exists admin_articles_sort_order_idx on admin_articles(sort_order);
create unique index if not exists admin_articles_kind_slug_unique on admin_articles(kind, slug);

-- 询盘表
create table if not exists inquiries (
  id varchar(36) primary key default gen_random_uuid(),
  name varchar(128) not null,
  email varchar(255) not null,
  phone varchar(64) not null default '',
  country varchar(128) not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists inquiries_is_read_idx on inquiries(is_read);
create index if not exists inquiries_created_at_idx on inquiries(created_at);

-- 后台账号表（密码 scrypt 加盐哈希存储）
create table if not exists admin_users (
  id varchar(36) primary key default gen_random_uuid(),
  username varchar(64) not null,
  password_hash varchar(255) not null,
  created_at timestamptz not null default now()
);
create unique index if not exists admin_users_username_unique on admin_users(username);

-- ------------------------------------------------------------
-- 行级安全（RLS）：无 policy 时默认拒绝所有外部访问，
-- 后端 service_role key（BYPASSRLS）可正常读写，anon/authenticated 无法读取业务数据。
-- 双保险：即使页面 "Enable RLS on new tables automatically" 未勾选，此处也会显式开启。
-- ------------------------------------------------------------
alter table health_check enable row level security;
alter table admin_products enable row level security;
alter table admin_solutions enable row level security;
alter table admin_articles enable row level security;
alter table inquiries enable row level security;
alter table admin_users enable row level security;

-- 提示：执行完成后可运行以下命令自查（结果应为 6 行）
-- select tablename from pg_tables where schemaname = 'public' and tablename in
--   ('health_check','admin_products','admin_solutions','admin_articles','inquiries','admin_users');