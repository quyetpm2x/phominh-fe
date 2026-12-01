// Kích thước ảnh trong bài — chép quy tắc của app (web-app/app/src/features/home/mediaLayout.ts) để admin thấy đúng như
// Dòng tin. Không import gì để node --test nạp trực tiếp được.
// - 1 ảnh: rộng hết cột, cao theo tỉ lệ, cao nhất bằng bề ngang (ảnh dọc hẹp lại, nằm sát trái).
// - Nhiều ảnh: cùng chiều cao, vuốt ngang; mỗi ảnh rộng ít nhất 80% cột (trừ khi chạm trần chiều cao).
// - Khung dọc nhất 3:4, ngang nhất 2:1 — phần thừa bị cắt, bấm vào xem ảnh đủ.

export const DEFAULT_ASPECT = 0.8;
export const TALLEST_ASPECT = 3 / 4;
export const WIDEST_ASPECT = 2;
const MIN_SHARE = 0.8;

const usable = (aspect: number) =>
  Number.isFinite(aspect) && aspect > 0 ? aspect : DEFAULT_ASPECT;

export function mediaSizes(aspects: readonly number[], contentWidth: number) {
  const framed = aspects.map((aspect) =>
    Math.min(Math.max(usable(aspect), TALLEST_ASPECT), WIDEST_ASPECT),
  );
  if (framed.length <= 1) {
    const aspect = framed[0] ?? DEFAULT_ASPECT;
    const height = Math.min(contentWidth / aspect, contentWidth);
    return framed.map(() => ({ width: Math.round(height * aspect), height: Math.round(height) }));
  }
  const minWidth = contentWidth * MIN_SHARE;
  const height = Math.min(
    minWidth / Math.min(...framed),
    contentWidth / Math.max(...framed),
    contentWidth,
  );
  return framed.map((aspect) => ({
    width: Math.round(height * aspect),
    height: Math.round(height),
  }));
}
