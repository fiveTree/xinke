'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function DeleteSolutionButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`确定删除方案「${name}」吗？删除后前台将立即下架。`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/solutions/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        window.alert(data.error || '删除失败');
        return;
      }
      router.refresh();
    } catch {
      window.alert('网络错误，请重试');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
    >
      {deleting ? '删除中…' : '删除'}
    </button>
  );
}
