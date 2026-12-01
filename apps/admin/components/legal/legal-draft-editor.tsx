'use client';

import { cn } from '@pho-minh/ui';

import type { LegalDraftInput } from '@/hooks/useLegalDocuments';
import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';

// Form soạn bản nháp (dùng cho cả bản mới lẫn sửa nháp có sẵn). State nằm ở LegalVersionDetail để tab "So sánh" dùng
// đúng nội dung đang gõ (chưa lưu).
export function LegalDraftEditor({
  value,
  onChange,
}: {
  value: LegalDraftInput;
  onChange: (next: LegalDraftInput) => void;
}) {
  const set = (patch: Partial<LegalDraftInput>) => onChange({ ...value, ...patch });
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
        <label className={FIELD_LABEL}>
          Phiên bản
          <input
            value={value.version}
            maxLength={40}
            onChange={(event) => set({ version: event.target.value })}
            placeholder="2026-12"
            className={cn(FIELD, 'mt-1.5 font-normal tabular-nums')}
          />
        </label>
        <label className={FIELD_LABEL}>
          Tóm tắt thay đổi
          <input
            value={value.changeNote}
            maxLength={500}
            onChange={(event) => set({ changeNote: event.target.value })}
            placeholder="VD: Bổ sung mục 4 về dữ liệu vị trí"
            className={cn(FIELD, 'mt-1.5 font-normal')}
          />
        </label>
      </div>
      <label className={FIELD_LABEL}>
        Nội dung văn bản
        <span className={FIELD_HINT}>
          Người dùng đọc đúng nội dung này trong app. Mỗi đoạn một dòng để so sánh thay đổi rõ ràng.
        </span>
        <textarea
          value={value.content}
          rows={18}
          onChange={(event) => set({ content: event.target.value })}
          className={cn(FIELD, 'mt-1.5 font-normal leading-relaxed')}
        />
      </label>
    </div>
  );
}
