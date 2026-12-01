'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { LookupEmpty, LookupLayout } from '@/components/lookup/lookup-layout';
import { RevealResultCard, type RevealResult } from '@/components/lookup/reveal-result';
import { useAdminErrorText } from '@/hooks/useAdminResource';
import { adminFetch } from '@/lib/adminApi';
import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Tra người viết thật của 1 bài / bình luận theo mã: bắt buộc lý do, mỗi lần tra ghi vào Log truy cập dữ liệu (F3).
/** Gọi API tra người viết thật; mỗi lần tra xoá kết quả cũ. */
function useReveal(type: 'post' | 'comment') {
  const errorText = useAdminErrorText();
  const [result, setResult] = React.useState<RevealResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const reveal = async (id: string, reason: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      setResult(
        await adminFetch<RevealResult>('/api/admin/anonymous-identity-reveals', {
          method: 'POST',
          body: JSON.stringify({ type, id, reason }),
        }),
      );
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  };
  return { result, error, loading, reveal };
}

export function ContentLookup({
  type,
  header,
}: {
  type: 'post' | 'comment';
  header: React.ReactNode;
}) {
  const [id, setId] = React.useState('');
  const [reason, setReason] = React.useState('');
  const { result, error, loading, reveal } = useReveal(type);
  const label = type === 'post' ? 'bài đăng' : 'bình luận';
  const badId = id.trim() !== '' && !UUID.test(id.trim());
  const canSubmit = UUID.test(id.trim()) && reason.trim().length >= 5 && !loading;
  const submit = () => reveal(id.trim(), reason.trim());
  return (
    <LookupLayout
      header={header}
      form={
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (canSubmit) void submit();
          }}
          className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
        >
          <LookupFields
            label={label}
            id={id}
            onId={setId}
            badId={badId}
            reason={reason}
            onReason={setReason}
          />
          <LoadingButton
            type="submit"
            loading={loading}
            disabled={!canSubmit}
            className="bg-primary hover:bg-admin-wine-dark h-11 w-full rounded-lg text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Tra người viết
          </LoadingButton>
        </form>
      }
      result={<ContentResult error={error} result={result} loading={loading} label={label} />}
    />
  );
}

function LookupFields(props: {
  label: string;
  id: string;
  onId: (value: string) => void;
  badId: boolean;
  reason: string;
  onReason: (value: string) => void;
}) {
  return (
    <>
      <label className={FIELD_LABEL}>
        Mã {props.label}
        <span className={FIELD_HINT}>
          Chép từ chip mã ở màn Report, Quản lý bài đăng hoặc modal chi tiết.
        </span>
        <input
          value={props.id}
          onChange={(event) => props.onId(event.target.value)}
          placeholder="161ef495-fca9-450c-ad3e-f8dc81f34130"
          aria-invalid={props.badId || undefined}
          spellCheck={false}
          className={cn(FIELD, 'mt-1.5 font-mono text-sm font-normal')}
        />
        {props.badId ? (
          <span className="text-admin-red-text mt-1 block text-xs font-normal">
            Mã phải có dạng 8-4-4-4-12 ký tự.
          </span>
        ) : null}
      </label>
      <label className={FIELD_LABEL}>
        Lý do tra cứu
        <span className={FIELD_HINT}>
          Tối thiểu 5 ký tự. Lưu vào Log truy cập dữ liệu (F3) kèm tên bạn — chỉ tra khi có lý do
          chính đáng.
        </span>
        <textarea
          value={props.reason}
          rows={2}
          onChange={(event) => props.onReason(event.target.value)}
          placeholder="VD: Xác minh vi phạm nghiêm trọng theo report…"
          className={cn(FIELD, 'mt-1.5 resize-y font-normal')}
        />
      </label>
    </>
  );
}

function ContentResult(props: {
  error: string | null;
  result: RevealResult | null;
  loading: boolean;
  label: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <AdminError message={props.error} />
      {props.result ? (
        <RevealResultCard result={props.result} />
      ) : props.loading ? (
        <AdminSkeleton rows={3} />
      ) : (
        <LookupEmpty>
          Nhập mã {props.label} và lý do, kết quả (nội dung + người viết thật) hiện ở đây.
        </LookupEmpty>
      )}
    </div>
  );
}
