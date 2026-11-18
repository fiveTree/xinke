'use client';

import { useEffect, useRef } from 'react';
import {
  Bold,
  Eraser,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Underline,
  Unlink2,
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

interface ToolItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  command: string;
  arg?: string;
}

const TOOLS: ToolItem[] = [
  { icon: Bold, label: '加粗', command: 'bold' },
  { icon: Italic, label: '斜体', command: 'italic' },
  { icon: Underline, label: '下划线', command: 'underline' },
  { icon: Heading2, label: '二级标题', command: 'formatBlock', arg: 'h2' },
  { icon: Heading3, label: '三级标题', command: 'formatBlock', arg: 'h3' },
  { icon: List, label: '无序列表', command: 'insertUnorderedList' },
  { icon: ListOrdered, label: '有序列表', command: 'insertOrderedList' },
];

/** 轻量富文本编辑器：contentEditable + execCommand，产出受控 HTML */
export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.execCommand('styleWithCSS', false, 'false');
  }, []);

  // 仅在外部值变化（如切换语言 Tab）时同步 DOM，编辑期间不回写以免光标跳动
  useEffect(() => {
    const el = ref.current;
    if (el && el.innerHTML !== value) {
      el.innerHTML = value;
    }
  }, [value]);

  function emit() {
    onChange(ref.current?.innerHTML ?? '');
  }

  function exec(command: string, arg?: string) {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  }

  function addLink() {
    const url = window.prompt('链接地址（https://…）');
    if (url) exec('createLink', url);
  }

  return (
    <div className="border border-line bg-white">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line bg-paper px-2 py-1.5">
        {TOOLS.map((tool) => (
          <button
            key={tool.label}
            type="button"
            title={tool.label}
            aria-label={tool.label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec(tool.command, tool.arg)}
            className="flex size-8 items-center justify-center text-ink/70 transition-colors hover:bg-sand hover:text-pine"
          >
            <tool.icon className="size-4" />
          </button>
        ))}
        <span className="mx-1 h-5 w-px bg-line" />
        <button
          type="button"
          title="插入链接"
          aria-label="插入链接"
          onMouseDown={(e) => e.preventDefault()}
          onClick={addLink}
          className="flex size-8 items-center justify-center text-ink/70 transition-colors hover:bg-sand hover:text-pine"
        >
          <Link2 className="size-4" />
        </button>
        <button
          type="button"
          title="移除链接"
          aria-label="移除链接"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('unlink')}
          className="flex size-8 items-center justify-center text-ink/70 transition-colors hover:bg-sand hover:text-pine"
        >
          <Unlink2 className="size-4" />
        </button>
        <button
          type="button"
          title="清除格式"
          aria-label="清除格式"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('removeFormat')}
          className="flex size-8 items-center justify-center text-ink/70 transition-colors hover:bg-sand hover:text-pine"
        >
          <Eraser className="size-4" />
        </button>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder ?? ''}
        onInput={emit}
        onBlur={emit}
        className="min-h-[220px] px-4 py-3 text-sm leading-relaxed text-ink outline-none empty:before:text-ink/35 empty:before:content-[attr(data-placeholder)] [&_a]:text-amber-dark [&_a]:underline [&_h2]:mt-3 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-pine [&_h3]:mt-2 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-pine [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
      />
    </div>
  );
}
