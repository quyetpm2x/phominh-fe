'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { SkeletonBlock } from '@/components/admin-loading';
import { SaveActions } from '@/components/save-actions';
import type { AdminTopic } from '@/components/topic-select';
import { useAdminResource } from '@/hooks/useAdminResource';

// Ẩn chủ đề khi đăng bài mới: mỗi chủ đề là 1 nút bật/tắt (aria-pressed = đang ẩn). Bài đã đăng giữ nguyên chủ đề.
export function HiddenTopics({
  value,
  saving,
  save,
}: {
  value: string[];
  saving: boolean;
  save: (value: string[]) => Promise<void>;
}) {
  const { data, error, reload } = useAdminResource<AdminTopic[]>('/api/admin/post-topics');
  const [selected, setSelected] = React.useState(value);
  React.useEffect(() => setSelected(value), [value]);
  const dirty = JSON.stringify([...value].sort()) !== JSON.stringify([...selected].sort());
  return (
    <div className="px-5 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p id="hidden-topics-label" className="text-sm font-semibold text-stone-900">
          Ẩn chủ đề khi đăng bài mới
        </p>
        <p className="text-sm tabular-nums text-stone-600">
          Đang ẩn {selected.length}
          {data ? `/${data.length}` : ''} chủ đề
        </p>
      </div>
      <p className="mt-0.5 text-sm text-stone-600">
        Bấm để ẩn hoặc hiện lại. Bài đã đăng giữ nguyên chủ đề.
      </p>
      {error ? (
        <p role="alert" className="text-admin-red-text mt-3 text-sm">
          {error}{' '}
          <button type="button" onClick={() => void reload()} className="font-semibold underline">
            Thử lại
          </button>
        </p>
      ) : null}
      {data ? (
        <TopicChips topics={data} selected={selected} onChange={setSelected} />
      ) : error ? null : (
        <ChipsSkeleton />
      )}
      {dirty || saving ? (
        <SaveActions
          className="mt-4 justify-end"
          label="Lưu chủ đề ẩn"
          saving={saving}
          onCancel={() => setSelected(value)}
          onSave={() => void save(selected)}
        />
      ) : null}
    </div>
  );
}

function TopicChips(props: {
  topics: AdminTopic[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const { selected } = props;
  const toggle = (id: string) =>
    props.onChange(
      selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
    );
  return (
    <div role="group" aria-labelledby="hidden-topics-label" className="mt-3 flex flex-wrap gap-2">
      {props.topics.map((topic) => {
        const hidden = selected.includes(topic.id);
        return (
          <button
            key={topic.id}
            type="button"
            aria-pressed={hidden}
            onClick={() => toggle(topic.id)}
            className={cn(
              'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm',
              hidden
                ? 'border-stone-700 bg-stone-700 text-white'
                : 'border-stone-300 bg-white text-stone-900 hover:border-stone-500',
            )}
          >
            {hidden ? <EyeOff /> : null}
            {topic.label}
          </button>
        );
      })}
    </div>
  );
}

function EyeOff() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 2l12 12M6.6 6.6a2 2 0 002.8 2.8M4.2 4.3C2.9 5.2 2 6.5 1.5 8c1.1 3 3.7 5 6.5 5 1.3 0 2.5-.4 3.5-1.1M7 3.1c.3 0 .7-.1 1-.1 2.8 0 5.4 2 6.5 5-.3.9-.8 1.7-1.4 2.4" />
    </svg>
  );
}

function ChipsSkeleton() {
  return (
    <div role="status" aria-label="Đang tải chủ đề" className="mt-3 flex flex-wrap gap-2">
      {['w-20', 'w-28', 'w-24', 'w-16', 'w-24', 'w-20'].map((width, index) => (
        <SkeletonBlock key={index} label="" className={`h-8 rounded-full ${width}`} />
      ))}
    </div>
  );
}
