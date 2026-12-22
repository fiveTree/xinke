import { pgTable, serial, timestamp, varchar, integer, boolean, text, jsonb, index, unique } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 管理后台可编辑的产品。content 结构：
// { en: { name, power, output, desc, features: string[] }, zh: {...}, es: {...}, ru: {...} }
export const adminProducts = pgTable(
	"admin_products",
	{
		id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
		slug: varchar("slug", { length: 128 }).notNull().unique(),
		category_id: varchar("category_id", { length: 64 }).notNull(),
		image: varchar("image", { length: 512 }).notNull().default(""),
		sort_order: integer("sort_order").notNull().default(0),
		content: jsonb("content").notNull(),
		created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [
		index("admin_products_category_id_idx").on(table.category_id),
		index("admin_products_sort_order_idx").on(table.sort_order),
	]
);

// 管理后台可编辑的解决方案。content 结构：
// { en: { name, scenario, body(富文本HTML) }, zh: {...}, es: {...}, ru: {...} }
export const adminSolutions = pgTable(
	"admin_solutions",
	{
		id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
		slug: varchar("slug", { length: 128 }).notNull().unique(),
		category_id: varchar("category_id", { length: 64 }).notNull(),
		image: varchar("image", { length: 512 }).notNull().default(""),
		sort_order: integer("sort_order").notNull().default(0),
		content: jsonb("content").notNull(),
		created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [
		index("admin_solutions_category_id_idx").on(table.category_id),
		index("admin_solutions_sort_order_idx").on(table.sort_order),
	]
);

// 管理后台可编辑的文章（新闻 + 案例研究共用）。kind 区分类型：news=公司新闻, case=案例研究。
// content 结构：{ en: { title, category, excerpt, body(富文本HTML) }, zh: {...}, es: {...}, ru: {...} }
export const adminArticles = pgTable(
	"admin_articles",
	{
		id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
		slug: varchar("slug", { length: 128 }).notNull(),
		kind: varchar("kind", { length: 16 }).notNull(),
		image: varchar("image", { length: 512 }).notNull().default(""),
		date: varchar("date", { length: 16 }).notNull().default(""),
		sort_order: integer("sort_order").notNull().default(0),
		content: jsonb("content").notNull(),
		created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [
		index("admin_articles_kind_idx").on(table.kind),
		index("admin_articles_sort_order_idx").on(table.sort_order),
		unique("admin_articles_kind_slug_unique").on(table.kind, table.slug),
	]
);

// 联系表单询盘
export const inquiries = pgTable(
	"inquiries",
	{
		id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
		name: varchar("name", { length: 128 }).notNull(),
		email: varchar("email", { length: 255 }).notNull(),
		phone: varchar("phone", { length: 64 }).notNull().default(""),
		country: varchar("country", { length: 128 }).notNull().default(""),
		message: text("message").notNull(),
		is_read: boolean("is_read").notNull().default(false),
		created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [
		index("inquiries_is_read_idx").on(table.is_read),
		index("inquiries_created_at_idx").on(table.created_at),
	]
);

// 管理后台登录账号（密码以 scrypt 哈希存储，绝不落库明文）
export const adminUsers = pgTable(
	"admin_users",
	{
		id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
		username: varchar("username", { length: 64 }).notNull(),
		password_hash: varchar("password_hash", { length: 255 }).notNull(),
		created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [
		unique("admin_users_username_unique").on(table.username),
	]
);

// 站点级 key-value 配置（如询盘邮件提醒收件人、客户回执开关等），后台「系统设置」维护
export const siteConfig = pgTable(
	"site_config",
	{
		key: varchar("key", { length: 64 }).primaryKey(),
		value: jsonb("value").notNull(),
		updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
	}
);

export type AdminProduct = typeof adminProducts.$inferSelect;
export type AdminSolution = typeof adminSolutions.$inferSelect;
export type AdminArticle = typeof adminArticles.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;
export type Inquiry = typeof inquiries.$inferSelect;
