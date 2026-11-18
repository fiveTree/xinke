'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Loader2 } from 'lucide-react';
import { RichTextEditor } from './rich-text-editor';
import type { ArticleKind } from '@/lib/article-validation';

const LOCALES = [
  { key: 'zh', label: '中文' },
  { key: 'en', label: 'English' },
  { key: 'es', label: 'Español' },
  { key: 'ru', label: 'Русский' },
] as const;

type LocaleKey = (typeof LOCALES)[number]['key'];

export interface ArticleLocaleFormState {
  title: string;
  category: string;
  excerpt: string;
  body: string; // 富文本 HTML
}

export interface ArticleFormInitial {
  slug: string;
  image: string;
  date: string;
  sort_order: number;
  content: Record<LocaleKey, ArticleLocaleFormState>;
}

const EMPTY_LOCALE: ArticleLocaleFormState = { title: '', category: '', excerpt: '', body: '' };

export function emptyArticleInitial(): ArticleFormInitial {
  return {
    slug: '',
    image: '',
    date: '',
    sort_order: 0,
    content: { zh: { ...EMPTY_LOCALE }, en: { ...EMPTY_LOCALE }, es: { ...EMPTY_LOCALE }, ru: { ...EMPTY_LOCALE } },
  };
}

const KIND_META: Record<ArticleKind, { label: string; listPath: string }> = {
  news: { label: '公司新闻', listPath: '/admin/news' },
  case: { label: '案例研究', listPath: '/admin/cases' },
};

const inputCls =
  'h-10 w-full border border-line bg-white px-3 text-sm outline-none transition-colors focus:border-pine';
const textareaCls =
  'w-full border border-line bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-pine';
const labelCls = 'mb-1.5 block text-xs font-semibold tracking-wider text-ink/70 uppercase';

export function ArticleForm({
  mode,
  kind,
  articleId,
  initial,
}: {
  mode: 'create' | 'edit';
  kind: ArticleKind;
  articleId?: string;
  initial: ArticleFormInitial;
}) {
  const router = useRouter();
  const meta = KIND_META[kind];
  const [form, setForm] = useState<ArticleFormInitial>(initial);
  const [activeTab, setActiveTab] = useState<LocaleKey>('zh');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? '上传失败，请重试');
      }
      setForm((prev) => ({ ...prev, image: data.url as string }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : '上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  function setLocaleField(locale: LocaleKey, field: keyof ArticleLocaleFormState, value: string) {
    setForm((prev) => ({
      ...prev,
      content: { ...prev.content, [locale]: { ...prev.content[locale], [field]: value } },
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        slug: form.slug,
        kind,
        image: form.image,
        date: form.date,
        sort_order: form.sort_order,
        content: Object.fromEntries(
          LOCALES.map(({ key }) => [
            key,
            {
              title: form.content[key].title,
              category: form.content[key].category,
              excerpt: form.content[key].excerpt,
              body: form.content[key].body,
            },
          ]),
        ),
      };
      const url = mode === 'create' ? '/api/admin/articles' : `/api/admin/articles/${articleId}`;
      const res = await fetch(url, {
        method: mode === 'create' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || '保存失败');
        return;
      }
      router.push(meta.listPath);
      router.refresh();
    } catch {
      setError('网络错误，请重试');
    } finally {
      setSaving(false);
    }
  }

  const tab = form.content[activeTab];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 基础信息 */}
      <section className="border-t-2 border-pine bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-base font-semibold text-pine uppercase">基础信息</h2>
          <span className="bg-sand px-2 py-0.5 text-xs font-medium text-pine">{meta.label}</span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Slug（URL 标识，同类型内唯一）*</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required
              placeholder="例如 indonesia-6-8tph-waste-wood"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>发布日期（YYYY-MM-DD）</label>
            <input
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              placeholder="2025-01-01"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>排序值（数字越小越靠前）</label>
            <input
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) || 0 })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>封面图片</label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex h-10 items-center gap-2 border border-pine px-4 text-xs font-semibold text-pine transition-colors clip-corner hover:bg-pine hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                {uploading ? '上传中…' : form.image ? '上传新图片' : '上传图片'}
              </button>
              {form.image && (
                <span className="text-xs break-all text-ink/50">{form.image}</span>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink/50">
              推荐尺寸：<span className="font-semibold text-amber-dark">横版 1200×750 px 及以上</span>
              （16:10 场景图在列表与详情页展示效果最佳），支持 JPG / PNG / WebP，单张不超过 5MB
            </p>
            {uploadError && <p className="mt-1 text-xs font-medium text-red-600">{uploadError}</p>}
            <input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="/news-x.jpg，或点击上方按钮上传后自动填充"
              className={`${inputCls} mt-2`}
            />
          </div>
        </div>
        {form.image && (
          <div className="mt-4">
            <p className={labelCls}>图片预览</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.image}
              alt="封面图片预览"
              className="h-40 border border-line bg-white object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
              onLoad={(e) => {
                (e.target as HTMLImageElement).style.display = '';
              }}
            />
          </div>
        )}
      </section>

      {/* 多语言内容 */}
      <section className="border-t-2 border-pine bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-pine uppercase">多语言内容</h2>
          <div className="flex gap-1">
            {LOCALES.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === key ? 'bg-pine text-white' : 'bg-sand text-ink/60 hover:text-pine'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-xs text-ink/50">
          英文标题为必填项；其他语言留空时前台将自动回退到英文内容。
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label className={labelCls}>标题 {activeTab === 'en' && '*'}</label>
            <input
              value={tab.title}
              onChange={(e) => setLocaleField(activeTab, 'title', e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>分类标签（列表卡片角标，如 公司新闻 / 项目案例）</label>
            <input
              value={tab.category}
              onChange={(e) => setLocaleField(activeTab, 'category', e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>摘要（列表页展示的一段话简介）</label>
            <textarea
              value={tab.excerpt}
              onChange={(e) => setLocaleField(activeTab, 'excerpt', e.target.value)}
              rows={3}
              className={textareaCls}
            />
          </div>
          <div>
            <label className={labelCls}>详情正文（富文本，详情页展示）</label>
            <RichTextEditor
              key={activeTab}
              value={tab.body}
              onChange={(html) => setLocaleField(activeTab, 'body', html)}
              placeholder="输入详情正文，可使用上方工具栏设置标题、加粗、列表与链接…"
            />
          </div>
        </div>
      </section>

      {error && (
        <p className="border border-red-600/30 bg-red-600/5 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center gap-2 bg-pine px-8 font-display text-sm font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-pine-deep disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving && <Loader2 className="size-4 animate-spin" />}
          {saving ? '保存中…' : '保存'}
        </button>
        <button
          type="button"
          onClick={() => router.push(meta.listPath)}
          className="text-sm font-semibold text-ink/60 hover:text-pine"
        >
          返回列表
        </button>
      </div>
    </form>
  );
}
