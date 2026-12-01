'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { useConfirm } from '@/components/confirm-dialog';
import { SaveActions } from '@/components/save-actions';
import { Section } from '@/components/section-card';
import {
  draftToConfig,
  fieldError,
  toDraft,
  type FeedRankingConfig,
  type RankingField,
} from '@/lib/feed-ranking-config';
import { FEED_RANKING_FIELDS, FEED_RANKING_GROUPS } from '@/lib/feed-ranking-groups';
import { FIELD_SM } from '@/lib/field-styles';

// Hệ số xếp hạng Dòng tin v2 (khoá `feedRanking`). Có hiệu lực từ lần tải Dòng tin kế tiếp của mỗi người (phiên đang lướt giữ
// thứ tự cũ). Lưu cả bảng 1 lần; "Về mặc định" gửi object rỗng — server tự lấy giá trị mặc định cho mọi hệ số.
export function FeedRankingCard(props: {
  value: FeedRankingConfig;
  saving: boolean;
  save: (value: FeedRankingConfig) => Promise<void>;
}) {
  const [confirm, confirmDialog] = useConfirm();
  const saved = React.useMemo(() => toDraft(props.value, FEED_RANKING_FIELDS), [props.value]);
  const [draft, setDraft] = React.useState(saved);
  React.useEffect(() => setDraft(saved), [saved]);
  const errors = FEED_RANKING_FIELDS.filter((field) => fieldError(field, draft[field.path] ?? ''));
  const changed = FEED_RANKING_FIELDS.filter((field) => draft[field.path] !== saved[field.path]);
  const reset = async () => {
    const ok = await confirm({
      title: 'Đưa mọi hệ số về mặc định?',
      description: 'Áp dụng từ lần tải Dòng tin kế tiếp của mỗi người.',
      confirmLabel: 'Về mặc định',
      tone: 'danger',
    });
    if (ok) await props.save({});
  };
  return (
    <>
      <Section
        id="xep-hang"
        title="Xếp hạng Dòng tin"
        description="Áp dụng từ lần tải Dòng tin kế tiếp. Đổi nhỏ từng chút và theo dõi số liệu trước khi đổi tiếp."
      >
        {FEED_RANKING_GROUPS.map((group) => (
          <fieldset key={group.title} className="px-5 py-4">
            <legend className="float-left mb-2 w-full text-xs font-semibold uppercase tracking-wide text-stone-600">
              {group.title}
            </legend>
            <div className="clear-left divide-y divide-stone-100">
              {group.fields.map((field) => (
                <RankingInput
                  key={field.path}
                  field={field}
                  value={draft[field.path] ?? ''}
                  changed={draft[field.path] !== saved[field.path]}
                  error={fieldError(field, draft[field.path] ?? '')}
                  onChange={(text) => setDraft({ ...draft, [field.path]: text })}
                />
              ))}
            </div>
          </fieldset>
        ))}
        <RankingFooter
          errors={errors.length}
          changed={changed.length}
          saving={props.saving}
          onReset={() => void reset()}
          onCancel={() => setDraft(saved)}
          onSave={() => void props.save(draftToConfig(draft, FEED_RANKING_FIELDS))}
        />
      </Section>
      {confirmDialog}
    </>
  );
}

function RankingFooter(props: {
  errors: number;
  changed: number;
  saving: boolean;
  onReset: () => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="bg-stone-25 flex flex-wrap items-center justify-between gap-2 px-5 py-3">
      <button
        type="button"
        onClick={props.onReset}
        className="rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
      >
        Về mặc định
      </button>
      <div className="flex items-center gap-3">
        <span aria-live="polite" className="text-sm text-stone-600">
          {props.errors
            ? `${props.errors} ô chưa hợp lệ`
            : props.changed
              ? `Đã sửa ${props.changed} hệ số`
              : 'Chưa có thay đổi'}
        </span>
        {props.changed || props.saving ? (
          <SaveActions
            label="Lưu xếp hạng"
            saving={props.saving}
            disabled={props.errors > 0}
            onCancel={props.onCancel}
            onSave={props.onSave}
          />
        ) : null}
      </div>
    </div>
  );
}

function RankingInput(props: {
  field: RankingField;
  value: string;
  changed: boolean;
  error: string | null;
  onChange: (text: string) => void;
}) {
  const { field } = props;
  const id = React.useId();
  // Lỗi gắn vào ô qua aria-describedby: đọc khi focus vào ô, không chen ngang mỗi lần gõ như role="alert".
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-x-4 py-2.5">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-sm text-stone-900">
          {field.label}
          {props.changed ? (
            <span className="text-primary ml-1.5 text-xs font-semibold">· đã sửa</span>
          ) : null}
        </label>
        <span id={`${id}-hint`} className="block text-xs text-stone-600">
          {field.hint}
        </span>
        {props.error ? (
          <span id={`${id}-error`} className="text-admin-red-text block text-xs font-semibold">
            {props.error}
          </span>
        ) : null}
      </div>
      <input
        id={id}
        value={props.value}
        inputMode="decimal"
        aria-invalid={props.error !== null}
        aria-describedby={props.error ? `${id}-hint ${id}-error` : `${id}-hint`}
        onChange={(event) => props.onChange(event.target.value)}
        className={cn(FIELD_SM, 'w-24 text-right text-sm tabular-nums')}
      />
    </div>
  );
}
