import type { useConfirm } from '@/components/confirm-dialog';
import type { LegalDocType, LegalDocumentItem, useLegalDocuments } from '@/hooks/useLegalDocuments';
import { formatDateTime } from '@/lib/legal-doc-format';

export const DOC_TYPE_LABEL: Record<LegalDocType, string> = {
  terms: 'Điều khoản sử dụng',
  privacy: 'Chính sách quyền riêng tư',
};

type Confirm = ReturnType<typeof useConfirm>[0];

// Thao tác ảnh hưởng người dùng thật (phát hành, hẹn giờ, xoá) — luôn hỏi lại, nói rõ hệ quả. Điều khoản sử dụng thì nhắc
// thêm: người dùng sẽ phải đồng ý lại.
export function useLegalActions(
  docType: LegalDocType,
  legal: ReturnType<typeof useLegalDocuments>,
  confirm: Confirm,
  onRemoved: () => void,
) {
  const label = (item: LegalDocumentItem) => `${DOC_TYPE_LABEL[item.docType]} bản ${item.version}`;
  const reaccept = docType === 'terms' ? ' Người dùng sẽ phải đồng ý lại điều khoản mới.' : '';
  return {
    publishNow: async (item: LegalDocumentItem) => {
      const ok = await confirm({
        title: `Phát hành ${label(item)} ngay?`,
        description: `Bản này thay bản đang áp dụng ngay lập tức.${reaccept}`,
        confirmLabel: 'Phát hành ngay',
      });
      if (ok) await legal.publish(item.id);
    },
    schedule: async (item: LegalDocumentItem, iso: string | null) => {
      const ok =
        iso === null ||
        (await confirm({
          title: `Hẹn phát hành ${label(item)}?`,
          description: `Tự áp dụng lúc ${formatDateTime(iso)}.${reaccept} Có thể huỷ hẹn trước giờ đó.`,
          confirmLabel: 'Hẹn giờ',
        }));
      if (ok) await legal.schedule(item.id, iso);
    },
    remove: async (item: LegalDocumentItem) => {
      const ok = await confirm({
        title: `Xoá bản nháp ${item.version}?`,
        description: 'Không khôi phục được.',
        confirmLabel: 'Xoá bản nháp',
        tone: 'danger',
      });
      if (ok && (await legal.remove(item.id)) !== null) onRemoved();
    },
  };
}
