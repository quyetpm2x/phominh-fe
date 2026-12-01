'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { formatConfigNumber, InlineSetting } from './setting-fields';

import { useConfirm } from '@/components/confirm-dialog';
import { SaveActions } from '@/components/save-actions';
import { Section } from '@/components/section-card';
import { parseConfigInteger } from '@/lib/config-number';
import { FIELD_SM } from '@/lib/field-styles';

const formatVnd = (amount: number) => `${formatConfigNumber(amount)}đ`;
/** Màu từng hạng trên thanh chia quỹ: dải rượu vang → hồng, lặp lại nếu nhiều hạng hơn. */
const RANK_COLORS = [
  'bg-admin-wine-dark',
  'bg-admin-wine',
  'bg-admin-wine-raspberry',
  'bg-admin-wine-rose',
  'bg-admin-wine-pink',
  'bg-admin-wine-soft-border',
];

// Quỹ thưởng Đua Top và % từng hạng: giải = quỹ × %. Áp dụng ngay cho bảng trong app và cho lần chốt thưởng kế tiếp; các
// tháng đã chốt giữ nguyên. Ảnh hưởng tiền thật nên server từ chối nếu tổng % khác 100.
export function RewardSettingsCard(props: {
  pool: number;
  percents: number[];
  pendingKey: string | null;
  save: (key: 'rewardRankPercents', value: number[]) => Promise<void>;
  saveNumber: (key: 'rewardMonthlyPool', text: string) => Promise<void>;
}) {
  const [confirm, confirmDialog] = useConfirm();
  const savePool = async (text: string) => {
    const pool = parseConfigInteger(text);
    // Số không hợp lệ thì để saveNumber báo lỗi, không hỏi xác nhận.
    const ok =
      pool === null ||
      (await confirm({
        title: `Đổi quỹ thưởng tháng thành ${formatVnd(pool)}?`,
        description: 'Ảnh hưởng tiền thật: áp dụng cho lần chốt thưởng kế tiếp.',
        confirmLabel: 'Đổi quỹ thưởng',
      }));
    if (ok) await props.saveNumber('rewardMonthlyPool', text);
  };
  return (
    <>
      <Section
        id="thuong"
        title="Thưởng Đua Top"
        description="Giải từng hạng = quỹ × %. Áp dụng cho lần chốt thưởng kế tiếp, các tháng đã chốt giữ nguyên."
      >
        <InlineSetting
          label="Quỹ thưởng mỗi tháng"
          hint="Ảnh hưởng tiền thật."
          value={formatConfigNumber(props.pool)}
          suffix="đ"
          numeric
          saving={props.pendingKey === 'rewardMonthlyPool'}
          onSave={(text) => void savePool(text)}
        />
        <RankPercents {...props} confirm={confirm} />
      </Section>
      {confirmDialog}
    </>
  );
}

function RankPercents(props: {
  pool: number;
  percents: number[];
  pendingKey: string | null;
  save: (key: 'rewardRankPercents', value: number[]) => Promise<void>;
  confirm: ReturnType<typeof useConfirm>[0];
}) {
  const saved = props.percents.join(',');
  const [draft, setDraft] = React.useState(props.percents.map(String));
  React.useEffect(() => setDraft(saved.split(',')), [saved]);
  const parsed = draft.map(parseConfigInteger);
  const numbers = parsed.map((value) => value ?? 0);
  const total = numbers.reduce((sum, value) => sum + value, 0);
  const valid = total === 100 && parsed.every((value) => value !== null && value <= 100);
  const dirty = draft.join(',') !== saved;
  const submit = async () => {
    const ok = await props.confirm({
      title: 'Lưu tỉ lệ thưởng mới?',
      description: numbers.map((value, i) => `Hạng ${i + 1}: ${value}%`).join(' · '),
      confirmLabel: 'Lưu tỉ lệ',
    });
    if (ok) await props.save('rewardRankPercents', numbers);
  };
  return (
    <div className="px-5 py-4">
      <PercentTotal total={total} valid={valid} />
      <ShareBar numbers={numbers} />
      <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {draft.map((value, index) => (
          <RankRow
            key={index}
            index={index}
            value={value}
            invalid={parsed[index] === null || (parsed[index] ?? 0) > 100}
            amount={Math.round((props.pool * (numbers[index] ?? 0)) / 100)}
            onChange={(text) => setDraft(draft.map((item, i) => (i === index ? text : item)))}
          />
        ))}
      </ul>
      {dirty || props.pendingKey === 'rewardRankPercents' ? (
        <SaveActions
          className="mt-4 justify-end"
          label="Lưu tỉ lệ"
          saving={props.pendingKey === 'rewardRankPercents'}
          disabled={!valid}
          onCancel={() => setDraft(saved.split(','))}
          onSave={() => void submit()}
        />
      ) : null}
    </div>
  );
}

function PercentTotal({ total, valid }: { total: number; valid: boolean }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <p className="text-sm font-semibold text-stone-900">Chia quỹ theo hạng</p>
      <p
        aria-live="polite"
        className={cn(
          'text-sm tabular-nums',
          valid ? 'text-stone-600' : 'text-admin-red-text font-semibold',
        )}
      >
        Tổng {total}%{valid ? '' : ' — phải đúng 100%'}
      </p>
    </div>
  );
}

function RankRow(props: {
  index: number;
  value: string;
  invalid: boolean;
  amount: number;
  onChange: (text: string) => void;
}) {
  const { index } = props;
  return (
    <li className="flex items-center gap-3 text-sm">
      <span
        aria-hidden="true"
        className={cn('size-2.5 rounded-full', RANK_COLORS[index % RANK_COLORS.length])}
      />
      <span className="w-16 text-stone-700">Hạng {index + 1}</span>
      <input
        value={props.value}
        inputMode="numeric"
        aria-label={`Phần trăm hạng ${index + 1}`}
        aria-invalid={props.invalid}
        onChange={(event) => props.onChange(event.target.value)}
        className={cn(FIELD_SM, 'w-16 text-right text-sm tabular-nums')}
      />
      <span className="text-stone-600">%</span>
      <span className="ml-auto tabular-nums text-stone-900">{formatVnd(props.amount)}</span>
    </li>
  );
}

/** Thanh chia quỹ: mỗi đoạn rộng đúng % của hạng đó; phần thiếu (tổng < 100%) để trống, thấy ngay còn hụt bao nhiêu. */
function ShareBar({ numbers }: { numbers: number[] }) {
  return (
    <div
      aria-hidden="true"
      className="mt-3 flex h-3 overflow-hidden rounded-full bg-stone-100 ring-1 ring-inset ring-stone-200"
    >
      {numbers.map((value, index) => (
        <span
          key={index}
          className={cn(
            'h-full transition-[width] duration-300 ease-out',
            RANK_COLORS[index % RANK_COLORS.length],
          )}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      ))}
    </div>
  );
}
