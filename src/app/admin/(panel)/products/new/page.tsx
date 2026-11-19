import { ProductForm } from '@/components/admin/product-form';
import { emptyInitial } from '@/components/admin/form-initials';

export const dynamic = 'force-dynamic';

export default function NewProductPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-pine uppercase">新增产品</h1>
      <p className="mt-1 mb-6 text-sm text-ink/60">创建后将立即出现在前台产品中心。</p>
      <ProductForm mode="create" initial={emptyInitial()} />
    </div>
  );
}
