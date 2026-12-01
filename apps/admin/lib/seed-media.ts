// Ảnh + video bài khởi động (E1): cùng giới hạn bài trên app — tối đa 6 mục trộn ảnh và video; ảnh JPEG/PNG/WebP ≤ 10 MB;
// video MP4/MOV ≤ 3 phút, ≤ 150 MB (admin tải bản gốc, trình duyệt không nén được).
// Không import runtime file lib khác để node --test nạp trực tiếp được.

export const SEED_MAX_MEDIA = 6;
export const SEED_MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const SEED_MAX_VIDEO_BYTES = 150 * 1024 * 1024;
export const SEED_MAX_VIDEO_MS = 180_000;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime'];
export const SEED_MEDIA_ACCEPT = [...IMAGE_TYPES, ...VIDEO_TYPES].join(',');

export type SeedMediaKind = 'image' | 'video';

interface FileLike {
  name: string;
  type: string;
  size: number;
}

export function mediaKindOf(type: string): SeedMediaKind | null {
  if (IMAGE_TYPES.includes(type)) return 'image';
  if (VIDEO_TYPES.includes(type)) return 'video';
  return null;
}

/** Lọc file được nhận (kèm loại); file bị loại thì gom 1 câu báo (ưu tiên lý do đầu tiên gặp). */
export function pickMediaFiles<F extends FileLike>(
  files: readonly F[],
  existing: number,
): { accepted: { file: F; kind: SeedMediaKind }[]; error: string | null } {
  const room = Math.max(0, SEED_MAX_MEDIA - existing);
  const accepted: { file: F; kind: SeedMediaKind }[] = [];
  let error: string | null = null;
  for (const file of files) {
    const kind = mediaKindOf(file.type);
    const max = kind === 'video' ? SEED_MAX_VIDEO_BYTES : SEED_MAX_IMAGE_BYTES;
    if (!kind) error ??= `“${file.name}” không phải ảnh (JPEG/PNG/WebP) hay video (MP4/MOV).`;
    else if (file.size > max) error ??= `“${file.name}” lớn hơn ${max / 1024 / 1024} MB.`;
    else if (accepted.length >= room) error ??= `Mỗi bài tối đa ${SEED_MAX_MEDIA} ảnh / video.`;
    else accepted.push({ file, kind });
  }
  return { accepted, error };
}

/** "1:05" — nhãn thời lượng video. */
export function durationLabel(ms: number): string {
  const total = Math.round(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
