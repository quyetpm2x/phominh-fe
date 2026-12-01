'use client';

import { LoadingButton } from '@/components/admin-loading';
import { LegalVersionMeta } from '@/components/legal/legal-version-meta';
import { Pill } from '@/components/pill';
import type { LegalDocumentItem } from '@/hooks/useLegalDocuments';
import { LEGAL_STATUS } from '@/lib/legal-doc-format';

interface HeaderProps {
  doc: LegalDocumentItem | null;
  dirty: boolean;
  saving: boolean;
  canSave: boolean;
  onSave: () => void;
  onCancel: () => void;
  onDuplicate?: () => void;
}

// Đầu khối chi tiết: phiên bản + trạng thái + mốc thời gian; bên phải là hành động chính của trạng thái đó (Lưu nháp khi
// đang có thay đổi, hoặc "Tạo bản nháp mới từ bản này" với bản đã phát hành).
export function LegalVersionHeader(props: HeaderProps) {
  const { doc } = props;
  const status = doc ? LEGAL_STATUS[doc.status] : null;
  const locked = doc !== null && doc.status !== 'draft' && doc.status !== 'scheduled';
  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold tabular-nums text-stone-900">
              {doc ? `Bản ${doc.version}` : 'Bản nháp mới'}
            </h2>
            {status ? <Pill tone={status.tone}>{status.label}</Pill> : null}
            {props.dirty ? (
              <span className="text-admin-amber-text text-sm font-semibold">
                · Có thay đổi chưa lưu
              </span>
            ) : null}
          </div>
          {doc?.changeNote ? <p className="mt-1 text-sm text-stone-700">{doc.changeNote}</p> : null}
        </div>
        <HeaderActions {...props} />
      </div>
      {doc ? <LegalVersionMeta doc={doc} /> : null}
      {locked ? (
        <p className="text-sm text-stone-600">
          Bản đã phát hành được khoá vì người dùng đã đồng ý đúng nội dung này.
        </p>
      ) : null}
    </header>
  );
}

function HeaderActions(props: HeaderProps) {
  if (props.onDuplicate) {
    return (
      <button
        type="button"
        onClick={props.onDuplicate}
        className="border-input rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 hover:bg-stone-50"
      >
        Tạo bản nháp mới từ bản này
      </button>
    );
  }
  if (!props.dirty) return null;
  return (
    <div className="flex gap-1.5">
      <button
        type="button"
        onClick={props.onCancel}
        className="rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
      >
        {props.doc ? 'Huỷ thay đổi' : 'Bỏ bản nháp'}
      </button>
      <LoadingButton
        type="button"
        loading={props.saving}
        disabled={!props.canSave}
        onClick={props.onSave}
        className="bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        Lưu nháp
      </LoadingButton>
    </div>
  );
}
