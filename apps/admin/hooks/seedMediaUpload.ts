import type { SeedMediaInput } from './useSeedContent';

import { adminFetch } from '@/lib/adminApi';
import { toFaststart } from '@/lib/mp4-faststart';
import { SEED_MAX_VIDEO_MS } from '@/lib/seed-media';
import { putWithProgress, readVideoMeta } from '@/lib/video-file';

const BASE = '/api/admin/seed-posts';

interface UploadTarget {
  uploadUrl: string;
  url: string;
  contentType: string;
}

/** Ảnh: tải qua backend vào kho ảnh của tài khoản hệ thống đứng tên bài khởi động. */
export async function uploadSeedImage(file: File, size: { width?: number; height?: number }) {
  const body = new FormData();
  body.append('file', file);
  const { url } = await adminFetch<{ url: string }>(`${BASE}/images`, { method: 'POST', body });
  return { kind: 'image', url, ...size } satisfies SeedMediaInput;
}

/**
 * Video: đọc thời lượng + ảnh bìa, dời mục lục lên đầu (faststart) nếu cần, xin link ký rồi tải thẳng lên R2. Admin tải
 * 1 bản (không có bản 480p) — backend dùng luôn bản này làm bản xem trước.
 */
export async function uploadSeedVideo(
  file: File,
  onProgress: (percent: number) => void,
): Promise<SeedMediaInput> {
  const meta = await readVideoMeta(file);
  if (meta.durationMs > SEED_MAX_VIDEO_MS + 1000) throw new Error('Video tối đa 3 phút.');
  const bytes = toFaststart(new Uint8Array(await file.arrayBuffer()));
  const video = new Blob([bytes as BlobPart], { type: file.type });
  const targets = await adminFetch<{
    full: UploadTarget;
    preview: UploadTarget;
    thumb: UploadTarget;
  }>(`${BASE}/videos/uploads`, {
    method: 'POST',
    body: JSON.stringify({
      container: file.type === 'video/quicktime' ? 'mov' : 'mp4',
      fullBytes: video.size,
      thumbBytes: meta.poster.size,
    }),
  });
  await putWithProgress(targets.thumb.uploadUrl, meta.poster, targets.thumb.contentType);
  await putWithProgress(targets.full.uploadUrl, video, targets.full.contentType, onProgress);
  return {
    kind: 'video',
    url: targets.full.url,
    previewUrl: targets.preview.url,
    thumbUrl: targets.thumb.url,
    width: meta.width,
    height: meta.height,
    durationMs: meta.durationMs,
  };
}
