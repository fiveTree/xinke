import { S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

/**
 * Cloudflare R2（S3 兼容）客户端工厂。
 *
 * 双模式策略：
 * - 部署到 Vercel 时配置 R2_* 环境变量 → 走 R2（生产路径，永久免费档）
 * - 沙箱开发环境未配置 R2_* 时 → 调用方回退到 coze-coding-dev-sdk 的 COZE 对象存储
 *   （accessKey/secretKey 为空串，由沙箱运行时注入身份）。
 *
 * 返回 null 表示未配置 R2，调用方应回退到 COZE 存储。
 */
export function getR2Client(): S3Client | null {
  const endpointUrl = process.env.R2_ENDPOINT_URL;
  const bucketName = process.env.R2_BUCKET_NAME;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!endpointUrl || !bucketName || !accessKeyId || !secretAccessKey) {
    return null;
  }

  return new S3Client({
    // R2 不校验 region，取 auto 即可；S3 兼容端点需 forcePathStyle
    region: process.env.R2_REGION ?? 'auto',
    endpoint: endpointUrl,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });
}

export function isR2Configured(): boolean {
  return getR2Client() !== null;
}

/** 生成带 UUID 前缀的存储 key（与 COZE SDK 行为对齐），如 products/xxxx-xxxx.jpg */
export function buildObjectKey(folder: string, ext: string): string {
  return `${folder}/${randomUUID()}${ext}`;
}