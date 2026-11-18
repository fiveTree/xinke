import { pgTable, serial, timestamp, varchar, integer, boolean, text, jsonb, index } from "drizzle-orm/pg-core"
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

export type AdminProduct = typeof adminProducts.$inferSelect;
export type AdminSolution = typeof adminSolutions.$inferSelect;
export type Inquiry = typeof inquiries.$inferSelect;
