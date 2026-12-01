'use client';

import * as React from 'react';

import { LocationPicker, type LocationPickerProps } from './location-picker';
import { StepCard } from './step-card';

import { formatLatLng, mapsUrl, parseLatLng } from '@/lib/seed-location';

// Bước 1 — đăng ở đâu. Đã có toạ độ hợp lệ thì gọn lại thành 1 dòng tóm tắt + nút Đổi, để khung soạn bài là trọng tâm
// khi đăng liên tiếp nhiều bài cho cùng 1 chỗ.
export function LocationSection(props: LocationPickerProps) {
  const coords = parseLatLng(props.coordsText);
  const [editing, setEditing] = React.useState(true);
  const collapsed = !editing && coords !== null;
  return (
    <StepCard
      step={1}
      title="Đăng ở đâu"
      done={collapsed}
      action={
        collapsed ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="text-primary text-sm font-semibold hover:underline"
          >
            Đổi
          </button>
        ) : null
      }
    >
      {collapsed ? (
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span aria-hidden="true">📍</span>
          <b className="text-stone-900">{props.name.trim() || 'Vị trí chưa đặt tên'}</b>
          <a
            href={mapsUrl(coords)}
            target="_blank"
            rel="noreferrer"
            className="text-primary text-xs tabular-nums hover:underline"
          >
            {formatLatLng(coords)} ↗
          </a>
        </p>
      ) : (
        <LocationPicker {...props} onDone={() => setEditing(false)} />
      )}
    </StepCard>
  );
}
