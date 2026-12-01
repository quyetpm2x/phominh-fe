import { NAV } from './nav';
import type { ScreenId } from './types';

const FLAT_NAME: Partial<Record<ScreenId, string>> = {};
NAV.forEach((g) => g.items.forEach((it) => (FLAT_NAME[it.id] = it.name)));

// Ported từ `detailed` trong Admin.dc.html (mô tả ngắn dưới tiêu đề trang) + tên/mô tả riêng
// của từng tab G1-G8 (mock lấy page.name/page.desc từ GTABS thay vì tên rút gọn trong nav).
const NAME_OVERRIDE: Partial<Record<ScreenId, string>> = {
  C2: 'Chi tiết người dùng',
  G1: 'Tỉ lệ thấy bài mới',
  G2: 'Sức khỏe nội dung theo khu vực',
  G3: 'Tăng trưởng & kích hoạt',
  G4: 'Giữ chân người dùng',
  G5: 'Tương tác nội dung',
  G7: 'An toàn & kiểm duyệt',
  G8: 'Chi phí vận hành',
};

const DESC: Partial<Record<ScreenId, string>> = {
  A2: 'Số liệu cốt lõi hôm nay và các việc đang chờ xử lý',
  A3: 'Cấp quyền theo từng chức năng cho tài khoản quản trị',
  B1: 'Xem nội dung, ảnh, chủ đề và ngữ cảnh bài đăng trước khi xử lý',
  C1: 'Tìm theo SĐT, xem số người đang tin tưởng',
  C2: 'Hồ sơ người dùng và lịch sử bài viết — mở nhanh trong modal',
  C7: 'Tra người viết thật của bài / bình luận (kể cả ẩn danh) hoặc tìm người dùng — tra nội dung bắt buộc lý do, lưu log',
  C8: 'Xem và huỷ phiếu tin tưởng gian lận, xem và thu hồi phiên đăng nhập của 1 người',
  A5: 'Giới hạn, tắt nhanh tính năng, bản app tối thiểu, mức thưởng, ẩn chủ đề',
  A6: 'Gửi thông báo tới toàn bộ người dùng hoặc 1 khu vực',
  A7: 'Xác thực 2 lớp cho tài khoản admin của bạn',
  A8: 'Người dùng theo vị trí Nhà, gom ô lưới — ô quá thưa được ẩn để không lộ nhà riêng',
  B6: 'Tin nhắn bị người nhận báo cáo — nội dung chỉ hiện sau khi ghi lý do',
  A4: 'Mọi thao tác thay đổi dữ liệu của admin, kèm lý do',
  B2: 'Kèm ngữ cảnh bài gốc và người đăng',
  B4: 'Các trường hợp hệ thống tự tạm khoá bình luận do phát hiện tấn công dồn dập',
  C3: 'Cụm tài khoản luôn vote qua lại cho nhau',
  C4: 'Cờ tham khảo, không tự động khoá — admin quyết định thủ công',
  C5: 'Hạn chế, khoá hoặc mở lại tài khoản — người dùng được báo kèm lý do',
  E1: 'Cho khu vực mới thí điểm chưa đủ người dùng',
  E3: 'Quản lý tích hợp nguồn như HSDC Maps',
  F1: 'Cập nhật Điều khoản sử dụng và Chính sách quyền riêng tư',
  F2: 'Tiếp nhận và xử lý yêu cầu xóa tài khoản, dữ liệu cá nhân',
  F3: 'Audit trail phục vụ minh bạch nội bộ và tuân thủ pháp lý',
  E2: 'Bật/tắt khu vực và so sánh hiệu quả giữa các khu',
  G1: 'Một con số phản ánh đúng "mở app biết ngay chuyện quanh mình"',
  G2: 'Theo dõi nội dung và mức độ hoạt động tại từng khu vực',
  G3: 'Theo dõi đăng ký, thiết lập khu nhà và lần tương tác đầu tiên',
  G4: 'Theo dõi người dùng quay lại theo nhóm đăng ký và khu vực',
  G5: 'Theo dõi lượt thích bài viết, bình luận và số người tương tác',
  G7: 'Đo hiệu quả thực tế của các cơ chế chống lạm dụng đã thiết kế',
  G8: 'Chi phí ước tính và hóa đơn vận hành theo tháng',
  H1: 'Tin nhắn khách gửi qua form Liên hệ trên web marketing',
  G10: 'Người dùng hoạt động, uy tín, thưởng, tin nhắn, ẩn danh — số thật tại lúc mở trang',
  G11: 'Giữ chân theo đợt, biến động người hoạt động, nội dung tự nhiên và ngưỡng giấy phép MXH',
  I1: 'Đối soát yêu cầu rút tiền, trạng thái cổng chi hộ và duyệt ngân hàng',
  J1: 'Toàn bộ bài đăng, sắp xếp theo thời gian đăng mới nhất',
};

export function screenName(id: ScreenId): string {
  return NAME_OVERRIDE[id] ?? FLAT_NAME[id] ?? id;
}

export function screenDesc(id: ScreenId): string {
  return DESC[id] ?? '';
}
