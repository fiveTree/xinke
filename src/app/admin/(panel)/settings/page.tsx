import { SettingsForm } from '@/components/admin/settings-form';
import { getSiteConfig } from '@/lib/site-config';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const config = await getSiteConfig();

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-pine uppercase">系统设置</h1>
      <p className="mt-1 text-sm text-ink/60">
        配置询盘邮件提醒的收件邮箱、客户回执等。保存后立即生效，无需重新部署。
      </p>
      <div className="mt-6">
        <SettingsForm initial={config} />
      </div>
    </div>
  );
}