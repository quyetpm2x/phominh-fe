// Đúng tên người dùng thấy trên app: nội dung ẩn danh hiện biệt danh (chưa đặt thì "Hàng xóm ẩn danh",
// khớp NICKNAME_FALLBACK ở backend), còn lại hiện tên thật.
const NICKNAME_FALLBACK = 'Hàng xóm ẩn danh';
const REAL_NAME_FALLBACK = 'Cư dân Phố Mình';

export function isAnonymous(displayMode: string): boolean {
  return displayMode === 'nickname';
}

export function publicName(
  displayMode: string,
  realName: string | null,
  nickname: string | null,
): string {
  if (isAnonymous(displayMode)) return nickname?.trim() || NICKNAME_FALLBACK;
  return realName?.trim() || REAL_NAME_FALLBACK;
}
