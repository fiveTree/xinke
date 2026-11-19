import { SolutionForm } from '@/components/admin/solution-form';
import { emptySolutionInitial } from '@/components/admin/form-initials';

export const dynamic = 'force-dynamic';

export default function NewSolutionPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-pine uppercase">新增方案</h1>
      <p className="mt-1 mb-6 text-sm text-ink/60">创建后将立即出现在前台解决方案列表。</p>
      <SolutionForm mode="create" initial={emptySolutionInitial()} />
    </div>
  );
}
