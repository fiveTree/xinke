import { NextRequest, NextResponse } from 'next/server';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { S3Storage } from 'coze-coding-dev-sdk';
import { getR2Client, isR2Configured } from '@/lib/object-storage';

const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

/** 将任意 Uint8Array 视图安全转成 ArrayBuffer（BodyInit 兼容类型） */
function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ key: string[] }> }) {
  const { key } = await params;
  const fileKey = key.join('/');

  // 基础安全校验：禁止路径穿越
  if (!fileKey || fileKey.includes('..') || fileKey.startsWith('/')) {
    return NextResponse.json({ error: 'Invalid key' }, { status: 400 });
  }

  try {
    let data: ArrayBuffer;
    if (isR2Configured()) {
      // Vercel 生产路径：从 Cloudflare R2 读取
      const r2 = getR2Client()!;
      const result = await r2.send(
        new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: fileKey }),
      );
      const body = result.Body;
      if (!body) throw new Error('Empty body');
      data = toArrayBuffer(await body.transformToByteArray());
    } else {
      // 沙箱兜底：使用 coze SDK 读取
      const storage = new S3Storage({
        endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
        accessKey: '',
        secretKey: '',
        bucketName: process.env.COZE_BUCKET_NAME,
        region: 'cn-beijing',
      });
      data = toArrayBuffer(new Uint8Array(await storage.readFile({ fileKey })));
    }

    const ext = fileKey.split('.').pop()?.toLowerCase() ?? '';
    return new NextResponse(data, {
      headers: {
        'Content-Type': CONTENT_TYPES[ext] ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
