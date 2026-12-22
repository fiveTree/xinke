import { NextRequest, NextResponse } from 'next/server';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { S3Storage } from 'coze-coding-dev-sdk';
import { isAdminRequest } from '@/lib/admin-auth';
import { getR2Client, isR2Configured, buildObjectKey } from '@/lib/object-storage';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

function getFallbackStorage(): S3Storage {
  return new S3Storage({
    endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
    accessKey: '',
    secretKey: '',
    bucketName: process.env.COZE_BUCKET_NAME,
    region: 'cn-beijing',
  });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: '未接收到文件' }, { status: 400 });
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return NextResponse.json({ error: '仅支持 JPG / PNG / WebP 格式图片' }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: '图片大小不能超过 5MB' }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());

    let key: string;
    if (isR2Configured()) {
      // Vercel 生产路径：直接写入 Cloudflare R2
      const r2 = getR2Client()!;
      key = buildObjectKey('products', ext);
      await r2.send(
        new PutObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME,
          Key: key,
          Body: buffer,
          ContentType: file.type,
        }),
      );
    } else {
      // 沙箱兜底：使用 coze SDK，SDK 会自动为文件名追加 UUID 前缀，最终 key 以返回值为准
      const storage = getFallbackStorage();
      key = await storage.uploadFile({
        fileContent: buffer,
        fileName: `products/upload${ext}`,
        contentType: file.type,
      });
    }
    return NextResponse.json({ success: true, key, url: `/api/images/${key}` });
  } catch (error) {
    console.error('[admin-upload] 上传失败:', error);
    return NextResponse.json({ error: '图片上传失败，请稍后重试' }, { status: 500 });
  }
}
