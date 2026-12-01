// Đọc metadata của 1 dòng nhật ký thành các dòng chi tiết dễ đọc (lý do hiện riêng nên không lặp ở đây).

type Metadata = Record<string, unknown> | null;

const text = (value: unknown): string => {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Bật' : 'Tắt';
  if (typeof value === 'number') return value.toLocaleString('vi-VN');
  if (Array.isArray(value)) return value.map(text).join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

const dateTime = (iso: unknown) =>
  typeof iso === 'string'
    ? new Date(iso).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
    : '—';

type Detail = { label: string; value: string };
type Reader = (metadata: Record<string, unknown>) => Detail[];

const bank: Reader = (meta) =>
  meta.bankCode ? [{ label: 'Ngân hàng', value: text(meta.bankCode) }] : [];

const GROUP_DECISION: Record<string, string> = {
  actioned: 'Xác nhận vi phạm',
  dismissed: 'Bác báo cáo',
};

/** Mã thao tác → cách đọc metadata của nó. Thao tác không có ở đây thì không hiện chi tiết. */
const READERS: Record<string, Reader> = {
  set_account_status: (meta) =>
    meta.restrictedUntil ? [{ label: 'Hạn chế đến', value: dateTime(meta.restrictedUntil) }] : [],
  update_config: (meta) => [{ label: 'Giá trị', value: `${text(meta.from)} → ${text(meta.to)}` }],
  update_admin_permissions: (meta) => {
    const keys = Array.isArray(meta.permissionKeys) ? meta.permissionKeys : [];
    return [
      { label: `${keys.length} quyền`, value: keys.length ? text(keys) : 'Không còn quyền nào' },
    ];
  },
  send_broadcast: (meta) => [
    { label: 'Tiêu đề', value: text(meta.title) },
    { label: 'Nội dung', value: text(meta.body) },
    { label: 'Số người nhận', value: text(meta.recipients) },
  ],
  reveal_bank_account: bank,
  verify_bank_account: bank,
  reject_bank_account: bank,
  create_pilot_area: (meta) => [
    { label: 'Khu', value: text(meta.name) },
    { label: 'Bán kính', value: `${text(meta.radiusKm)} km` },
  ],
  update_pilot_area: (meta) => [
    { label: 'Khu', value: text(meta.name) },
    { label: 'Giá trị', value: `${text(meta.from)} → ${text(meta.to)}` },
  ],
  set_pilot_area_active: (meta) => [
    { label: 'Khu', value: text(meta.name) },
    { label: 'Hoạt động', value: text(meta.isActive) },
  ],
  delete_legal_draft: (meta) => [
    { label: 'Văn bản', value: text(meta.docType) },
    { label: 'Phiên bản', value: text(meta.version) },
  ],
  // "Xử lý cả nhóm" (B1/B2/B6): 1 dòng cho cả nhóm report về cùng nội dung.
  report_group_decision: (meta) => [
    { label: 'Quyết định', value: GROUP_DECISION[String(meta.status)] ?? text(meta.status) },
    { label: 'Số báo cáo khác trong nhóm', value: text(meta.groupCount) },
    { label: 'Gỡ / ẩn nội dung', value: meta.contentRemoved ? 'Có' : 'Không' },
  ],
  process_payout: (meta) => [
    { label: 'Số tiền', value: `${text(meta.amount)} đ` },
    { label: 'Kết quả', value: text(meta.status) },
  ],
};

export function actionDetails(action: string, metadata: Metadata): Detail[] {
  const read = READERS[action];
  return metadata && read ? read(metadata) : [];
}
