import type { Metadata } from 'next';
import '../globals.css';

export const metadata: Metadata = {
  title: '管理后台 - 新颗重工',
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
