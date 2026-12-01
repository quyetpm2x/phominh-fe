'use client';

import { AdminSelect } from '@/components/admin-select';
import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';
import type { SeedExtrasForm } from '@/lib/seed-post-input';

const INPUT = `${FIELD} mt-1.5 font-normal`;

type FieldsProps = {
  value: SeedExtrasForm;
  onChange: (patch: Partial<SeedExtrasForm>) => void;
};

// Ô nhập riêng của bài khởi động loại khảo sát / sự kiện (E1) — hiện ngay dưới ô nội dung theo loại đang chọn. Bài thường
// không có ô nào thêm.
export function SeedPostExtrasFields(props: FieldsProps) {
  if (props.value.postType === 'poll') return <PollFields {...props} />;
  if (props.value.postType === 'event') return <EventFields {...props} />;
  return null;
}

function PollFields({ value, onChange }: FieldsProps) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className={`${FIELD_LABEL} sm:col-span-2`}>
        Các lựa chọn
        <span className={FIELD_HINT}>
          Mỗi dòng 1 lựa chọn. Từ 2 đến 6 dòng, mỗi dòng tối đa 60 ký tự.
        </span>
        <textarea
          value={value.pollOptions}
          onChange={(e) => onChange({ pollOptions: e.target.value })}
          rows={4}
          className={INPUT}
        />
      </label>
      <AdminSelect
        label="Cách chọn"
        value={value.pollMultiple ? 'multiple' : 'single'}
        onChange={(mode) => onChange({ pollMultiple: mode === 'multiple' })}
        options={[
          { value: 'single', label: 'Chọn 1' },
          { value: 'multiple', label: 'Chọn nhiều' },
        ]}
      />
      <AdminSelect
        label="Thời hạn"
        value={value.pollDurationDays}
        onChange={(pollDurationDays) => onChange({ pollDurationDays })}
        options={[
          { value: '1', label: '1 ngày' },
          { value: '3', label: '3 ngày' },
          { value: '7', label: '7 ngày' },
        ]}
      />
    </div>
  );
}

function EventFields({ value, onChange }: FieldsProps) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className={FIELD_LABEL}>
        Tên sự kiện
        <input
          value={value.eventTitle}
          onChange={(e) => onChange({ eventTitle: e.target.value })}
          maxLength={80}
          className={INPUT}
        />
      </label>
      <label className={FIELD_LABEL}>
        Địa điểm
        <input
          value={value.eventPlace}
          onChange={(e) => onChange({ eventPlace: e.target.value })}
          maxLength={120}
          className={INPUT}
        />
      </label>
      <label className={FIELD_LABEL}>
        Bắt đầu
        <span className={FIELD_HINT}>
          Giờ Việt Nam. Sau hiện tại ít nhất 30 phút, không quá 60 ngày.
        </span>
        <input
          type="datetime-local"
          value={value.eventStartsAt}
          onChange={(e) => onChange({ eventStartsAt: e.target.value })}
          className={INPUT}
        />
      </label>
      <label className={FIELD_LABEL}>
        Kết thúc
        <span className={FIELD_HINT}>Giờ Việt Nam. Để trống = bắt đầu + 2 giờ.</span>
        <input
          type="datetime-local"
          value={value.eventEndsAt}
          onChange={(e) => onChange({ eventEndsAt: e.target.value })}
          className={INPUT}
        />
      </label>
      <label className={FIELD_LABEL}>
        Giới hạn số người
        <span className={FIELD_HINT}>Từ 1 đến 10.000. Để trống = không giới hạn.</span>
        <input
          value={value.eventCapacity}
          onChange={(e) => onChange({ eventCapacity: e.target.value })}
          inputMode="numeric"
          maxLength={5}
          className={INPUT}
        />
      </label>
    </div>
  );
}
