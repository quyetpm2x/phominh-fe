import type { ConfirmOptions } from '@/components/confirm-dialog';
import type { PilotAreaItem } from '@/hooks/usePilotAreas';
import { formatCenter, formatDecimal, type PilotAreaValue } from '@/lib/pilot-area-form';

// Nội dung các hộp xác nhận của màn E2 — nói rõ hậu quả thay vì "Bạn chắc chứ?".

export function locationChangeConfirm(
  area: PilotAreaItem,
  next: PilotAreaValue,
  patch: Partial<PilotAreaValue>,
): ConfirmOptions {
  const centerMoved = patch.lat !== undefined || patch.lng !== undefined;
  return {
    title: `Đổi vùng của khu “${area.name}”?`,
    description: (
      <>
        <ul className="mb-2 space-y-0.5 tabular-nums">
          {centerMoved ? (
            <li>
              Tâm: {formatCenter(area)} → <strong>{formatCenter(next)}</strong>
            </li>
          ) : null}
          {patch.radiusKm !== undefined ? (
            <li>
              Bán kính: {formatDecimal(area.radiusKm, 2)} km →{' '}
              <strong>{formatDecimal(next.radiusKm, 2)} km</strong>
            </li>
          ) : null}
        </ul>
        Ai thuộc khu sẽ tính theo vùng mới ngay: số người dùng và bài đăng ở màn này, người nhận khi
        gửi thông báo theo khu, bộ lọc khu ở màn thống kê và vị trí bài khởi động đăng sau này. Bài
        khởi động đã đăng giữ nguyên vị trí cũ.
      </>
    ),
    confirmLabel: 'Lưu vùng mới',
  };
}

export function deactivateConfirm(area: PilotAreaItem): ConfirmOptions {
  return {
    title: `Tắt khu “${area.name}”?`,
    description:
      'Khu sẽ hiện là “Đã tắt” ở các màn thống kê. Đây là cờ theo dõi nội bộ: không chặn bảng tin hay việc đăng bài của người dùng trong khu. Có thể bật lại bất cứ lúc nào.',
    confirmLabel: 'Tắt khu vực',
    tone: 'danger',
  };
}
