import crypto from 'crypto';
import type { NextRequest } from 'next/server';

/** 管理员账号（按客户要求固定） */
const ADMIN_USERNAME = '18937850121';
const ADMIN_PASSWORD = 'nancy0121';

/** 会话签名密钥：生产环境建议通过 ADMIN_SECRET 环境变量覆盖 */
const SECRET = process.env.ADMIN_SECRET || 'xinke-admin-session-secret-2025';

export const ADMIN_COOKIE = 'xk_admin_session';
/** 会话有效期：7 天（秒） */
export const SESSION_MAX_AGE = 7 * 24 * 3600;

export function verifyAdminCredentials(username: string, password: string): boolean {
  return username === ADMIN_USERNAME && password === ADMIN_PASSWORD;
}

export function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
  const sig = crypto.createHmac('sha256', SECRET).update(`admin:${exp}`).digest('hex');
  return `${exp}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const dot = token.indexOf('.');
  if (dot <= 0) return false;
  const exp = Number(token.slice(0, dot));
  const sig = token.slice(dot + 1);
  if (!Number.isInteger(exp) || exp < Date.now() / 1000 || !sig) return false;
  const expected = crypto.createHmac('sha256', SECRET).update(`admin:${exp}`).digest('hex');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** API 路由鉴权 */
export function isAdminRequest(request: NextRequest): boolean {
  return verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value);
}

/**
 * 会话 Cookie 属性。
 * HTTPS 环境下必须使用 CHIPS 分区 Cookie（Secure + SameSite=None + Partitioned）：
 * 预览页面可能被嵌入 IDE 的 iframe（第三方上下文），现代浏览器默认拒存未分区的
 * 第三方 Cookie，会导致登录后浏览器不携带会话、被守卫重定向回登录页。
 * HTTP 本地环境保持 SameSite=Lax（SameSite=None 必须配合 Secure，HTTP 下无效）。
 */
export function getSessionCookieOptions(isHttps: boolean): {
  httpOnly: true;
  path: string;
  maxAge: number;
  secure: boolean;
  sameSite: 'none' | 'lax';
  partitioned?: boolean;
} {
  if (isHttps) {
    return {
      httpOnly: true,
      path: '/',
      maxAge: SESSION_MAX_AGE,
      secure: true,
      sameSite: 'none',
      partitioned: true,
    };
  }
  return {
    httpOnly: true,
    path: '/',
    maxAge: SESSION_MAX_AGE,
    secure: false,
    sameSite: 'lax',
  };
}

/** 从请求判定是否为 HTTPS（经反向代理时依赖 x-forwarded-proto，缺失时用 Host 兜底：非公网域名即本地） */
export function isHttpsRequest(request: NextRequest): boolean {
  if (request.headers.get('x-forwarded-proto') === 'https') return true;
  if (request.nextUrl.protocol === 'https:') return true;
  const host = request.headers.get('host') || '';
  return !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
}
