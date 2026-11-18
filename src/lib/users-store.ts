import crypto from 'crypto';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import type { AdminUser } from '@/storage/database/shared/schema';

/** 默认管理员账号（历史硬编码账号迁移为种子，首次访问时播种） */
export const DEFAULT_ADMIN_USERNAME = '18937850121';
export const DEFAULT_ADMIN_PASSWORD = 'nancy0121';

export type AdminUserListItem = Pick<AdminUser, 'id' | 'username' | 'created_at'>;

let usersCache: { time: number; list: AdminUserListItem[] | null } | null = null;
const USERS_CACHE_TTL = 10_000;

export function invalidateUsersCache(): void {
  usersCache = null;
}

/** scrypt 密码哈希，存储格式 salt:hash（不含明文） */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

/** 校验密码是否匹配哈希（timingSafeEqual 防时序攻击） */
export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  try {
    const candidate = crypto.scryptSync(password, salt, 64).toString('hex');
    const a = Buffer.from(candidate, 'hex');
    const b = Buffer.from(hash, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

/** 合法性校验：用户名 3-64 位（字母数字 + . _ @ -），密码 ≥6 位 */
export function validateUserInput(username: string, password: string): string | null {
  if (!/^[A-Za-z0-9._@-]{3,64}$/.test(username)) return '用户名需为 3-64 位字母、数字或 . _ @ - 字符';
  if (password.length < 6 || password.length > 128) return '密码长度需为 6-128 位';
  return null;
}

/** 表为空时播种默认管理员账号（历史硬编码账号） */
async function seedIfEmpty(client: ReturnType<typeof getSupabaseClient>): Promise<void> {
  const { count } = await client
    .from('admin_users')
    .select('*', { count: 'exact', head: true });
  if (count && count > 0) return;
  await client.from('admin_users').insert([
    { username: DEFAULT_ADMIN_USERNAME, password_hash: hashPassword(DEFAULT_ADMIN_PASSWORD) },
  ]);
}

/** 全部账号（不含密码哈希）；DB 不可用时返回 null 由调用方 fail-closed */
export async function getAdminUsers(): Promise<AdminUserListItem[] | null> {
  if (usersCache && Date.now() - usersCache.time < USERS_CACHE_TTL) return usersCache.list;
  const client = getSupabaseClient();
  try {
    await seedIfEmpty(client);
    const { data, error } = await client
      .from('admin_users')
      .select('id, username, created_at')
      .order('created_at', { ascending: true });
    if (error) throw new Error(error.message);
    const list: AdminUserListItem[] = data ?? [];
    usersCache = { time: Date.now(), list };
    return list;
  } catch (err) {
    console.error('[users-store] getAdminUsers failed:', err);
    usersCache = { time: Date.now(), list: null };
    return null;
  }
}

/** 新增账号；用户名已存在时返回 null */
export async function createAdminUser(username: string, password: string): Promise<AdminUserListItem | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('admin_users')
    .insert([{ username, password_hash: hashPassword(password) }])
    .select('id, username, created_at');
  if (error || !data || data.length === 0) return null;
  invalidateUsersCache();
  return data[0] as AdminUserListItem;
}

/** 删除账号（id 不存在时失败返回 false） */
export async function deleteAdminUser(id: string): Promise<boolean> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('admin_users')
    .delete()
    .eq('id', id);
  if (error) return false;
  invalidateUsersCache();
  return true;
}

/** 按用户名查账号（用于禁止删除当前登录账号） */
export async function getAdminUserByUsername(username: string): Promise<AdminUserListItem | null> {
  const list = await getAdminUsers();
  return list?.find((u) => u.username === username) ?? null;
}

/** 校验账号密码（登录入口）；DB 不可用时一律拒绝（fail-closed） */
export async function verifyCredentialsByDb(username: string, password: string): Promise<boolean> {
  const list = await getAdminUsers();
  if (!list) return false;
  const user = list.find((u) => u.username === username);
  if (!user) return false;
  const client = getSupabaseClient();
  const { data } = await client
    .from('admin_users')
    .select('password_hash')
    .eq('id', user.id)
    .maybeSingle();
  if (!data) return false;
  return verifyPassword(password, String(data.password_hash));
}