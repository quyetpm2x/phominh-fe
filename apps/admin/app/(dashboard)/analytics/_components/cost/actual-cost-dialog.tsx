'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminDialog, type AnimatedClose } from '@/components/admin-dialog';
import { AdminError } from '@/components/admin-error';
import { DialogSubmitFooter } from '@/components/dialog-submit-footer';
import { IntegerInput } from '@/components/integer-input';
import { useAdminErrorText } from '@/hooks/useAdminResource';
import type { ActualCostRow } from '@/hooks/useCostEstimate';
import { adminFetch } from '@/lib/adminApi';
import { formatVnd } from '@/lib/analytics-format';
import {
  COST_FIELDS,
  type CostEntry,
  type CostFormValues,
  monthLabel,
  parseCostForm,
  toFormValues,
  upsertMonth,
} from '@/lib/cost-format';
import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';

// Nhập / sửa chi phí thật của 1 tháng. Đổi tháng sang tháng đã có số thì điền sẵn số cũ và báo sẽ ghi đè.
export function ActualCostDialog(props: {
  initialMonth: string;
  rows: ActualCostRow[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const find = (month: string) => props.rows.find((row) => row.month === month);
  const [month, setMonth] = React.useState(props.initialMonth);
  const [values, setValues] = React.useState(() => toFormValues(find(props.initialMonth)));
  const existing = find(month);
  const entry = parseCostForm(values);
  const { saving, error, save } = useSaveMonth(props.rows, () => {
    props.onSaved();
    props.onClose();
  });

  return (
    <AdminDialog
      title={existing ? `Sửa chi phí ${monthLabel(month).toLowerCase()}` : 'Nhập hoá đơn tháng'}
      description="Ghi đúng số tiền trên hoá đơn của từng nhà cung cấp, đơn vị đồng."
      onClose={props.onClose}
      className="max-w-md"
    >
      {(close) => (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (entry) void save(month, entry, close);
          }}
          className="mt-4 flex flex-col gap-4"
        >
          <fieldset disabled={saving} aria-busy={saving} className="flex flex-col gap-4">
            <MonthField
              month={month}
              overwrite={!!existing}
              onChange={(next) => {
                setMonth(next);
                setValues(toFormValues(find(next)));
              }}
            />
            <CostFields values={values} setValues={setValues} />
          </fieldset>
          <p className="flex items-baseline justify-between rounded-lg bg-stone-50 px-3 py-2.5 text-sm">
            <span className="text-stone-700">Tổng tháng</span>
            <span className="font-semibold tabular-nums text-stone-900">
              {entry ? formatVnd(entry.sms + entry.storage + entry.maps) : '—'}
            </span>
          </p>
          <AdminError message={error} />
          <DialogSubmitFooter
            submitLabel={existing ? 'Lưu, thay số cũ' : 'Lưu chi phí'}
            loading={saving}
            disabled={!entry}
          />
        </form>
      )}
    </AdminDialog>
  );
}

function CostFields(props: {
  values: CostFormValues;
  setValues: React.Dispatch<React.SetStateAction<CostFormValues>>;
}) {
  return COST_FIELDS.map(({ key, label, hint }) => (
    <label key={key} className={FIELD_LABEL}>
      {label}
      <span className={FIELD_HINT}>{hint}</span>
      <span className="relative mt-1.5 block">
        <IntegerInput
          required
          value={props.values[key]}
          onChange={(text) => props.setValues((current) => ({ ...current, [key]: text }))}
          className={cn(FIELD, 'pr-8 text-right font-normal tabular-nums')}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-stone-600"
        >
          đ
        </span>
      </span>
    </label>
  ));
}

/** Ghi 1 tháng (gửi lại cả map vì backend lưu nguyên cấu hình), xong thì đóng hộp thoại có hiệu ứng rồi báo đã lưu. */
function useSaveMonth(rows: ActualCostRow[], onDone: () => void) {
  const errorText = useAdminErrorText();
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const save = async (month: string, entry: CostEntry, close: AnimatedClose) => {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await adminFetch('/api/admin/config-entries/monthlyActualCosts', {
        method: 'PUT',
        body: JSON.stringify({ value: upsertMonth(rows, month, entry) }),
      });
      close(onDone);
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  };
  return { saving, error, save };
}

function MonthField(props: {
  month: string;
  overwrite: boolean;
  onChange: (month: string) => void;
}) {
  return (
    <label className={FIELD_LABEL}>
      Tháng
      <input
        type="month"
        required
        value={props.month}
        onChange={(event) => props.onChange(event.target.value)}
        className={cn(FIELD, 'mt-1.5 font-normal tabular-nums')}
      />
      {props.overwrite ? (
        <span className="text-admin-amber-text mt-1.5 block text-xs font-normal">
          Tháng này đã có số. Lưu sẽ thay số cũ.
        </span>
      ) : null}
    </label>
  );
}
