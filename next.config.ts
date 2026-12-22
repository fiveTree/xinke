import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 自定义 server（tsup 打包）已移除，Vercel 直接使用标准 next build。
  // Next.js 16 默认 Turbopack，不配置任何 webpack 自定义项。
  serverExternalPackages: ['coze-coding-dev-sdk'],
  allowedDevOrigins: ['*.dev.coze.site'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;