import * as React from 'react';

import { uploadSeedImage, uploadSeedVideo } from '@/hooks/seedMediaUpload';
import { useAdminErrorText } from '@/hooks/useAdminResource';
import type { SeedMediaInput } from '@/hooks/useSeedContent';
import { AdminApiError } from '@/lib/adminApi';
import { pickMediaFiles, type SeedMediaKind } from '@/lib/seed-media';

export interface SeedMediaItem {
  key: string;
  kind: SeedMediaKind;
  /** File tại máy (object URL) — hiện ngay khi chọn, không đợi tải lên. */
  preview: string;
  status: 'uploading' | 'done' | 'error';
  /** Video: % đã tải lên kho. */
  progress?: number;
  result?: SeedMediaInput;
}

function measureImage(src: string): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({});
    img.src = src;
  });
}

// Ảnh + video bài khởi động: chọn là tải lên luôn (lần lượt từng mục, giữ đúng thứ tự chọn). Video kèm % tiến trình.
export function useSeedMedia() {
  const errorText = useAdminErrorText();
  const [items, setItems] = React.useState<SeedMediaItem[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const patch = (key: string, next: Partial<SeedMediaItem>) =>
    setItems((current) => current.map((i) => (i.key === key ? { ...i, ...next } : i)));

  async function upload(file: File, item: SeedMediaItem): Promise<SeedMediaInput> {
    if (item.kind === 'image') return uploadSeedImage(file, await measureImage(item.preview));
    return uploadSeedVideo(file, (progress) => patch(item.key, { progress }));
  }

  async function add(files: File[]) {
    const picked = pickMediaFiles(files, items.length);
    setError(picked.error);
    const added = picked.accepted.map(({ file, kind }) => ({
      file,
      item: {
        key: crypto.randomUUID(),
        kind,
        preview: URL.createObjectURL(file),
        status: 'uploading' as const,
      },
    }));
    setItems((current) => [...current, ...added.map((a) => a.item)]);
    for (const { file, item } of added) {
      try {
        patch(item.key, { status: 'done', result: await upload(file, item) });
      } catch (err) {
        patch(item.key, { status: 'error' });
        // Lỗi API qua errorText (hết phiên → về đăng nhập); lỗi đọc / tải video tại máy hiện thẳng câu báo.
        const local = err instanceof Error && !(err instanceof AdminApiError);
        setError(local ? err.message : errorText(err));
      }
    }
  }

  function remove(key: string) {
    setItems((current) => {
      const gone = current.find((i) => i.key === key);
      if (gone) URL.revokeObjectURL(gone.preview);
      return current.filter((i) => i.key !== key);
    });
  }

  function clear() {
    items.forEach((i) => URL.revokeObjectURL(i.preview));
    setItems([]);
    setError(null);
  }

  const uploaded = items.flatMap((i) => (i.status === 'done' && i.result ? [i.result] : []));
  const uploading = items.some((i) => i.status === 'uploading');
  return { items, error, add, remove, clear, uploaded, uploading };
}
