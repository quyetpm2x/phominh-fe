import * as React from 'react';

import type { CreateSeedPostInput } from '@/hooks/useSeedContent';
import { useSeedMedia } from '@/hooks/useSeedMedia';
import { parseLatLng } from '@/lib/seed-location';
import { buildSeedExtras, EMPTY_SEED_EXTRAS, type SeedExtrasForm } from '@/lib/seed-post-input';

export type SubmitSeedPost = (input: CreateSeedPostInput) => Promise<string | null>;

type Media = ReturnType<typeof useSeedMedia>;

/** Lý do nút Đăng đang tắt — hiện ngay cạnh nút để admin không phải đoán. */
function blockedReason(coordsText: string, content: string, media: Media): string | null {
  if (coordsText.trim() === '') return 'Nhập toạ độ hoặc chọn vị trí đã lưu';
  if (!parseLatLng(coordsText)) return 'Toạ độ chưa đúng dạng “vĩ độ, kinh độ”';
  if (media.uploading) return 'Đang tải ảnh / video lên…';
  if (media.items.some((i) => i.status === 'error')) return 'Bỏ mục tải lỗi trước khi đăng';
  if (content.trim() === '' && media.uploaded.length === 0)
    return 'Nhập nội dung hoặc thêm ảnh / video';
  return null;
}

// Trạng thái form đăng bài khởi động (E1). Đăng xong thì xoá nội dung + ảnh / video nhưng GIỮ vị trí, chủ đề, loại bài để đăng tiếp
// hàng loạt cho cùng 1 chỗ.
export function useSeedPostForm(creating: boolean, onSubmit: SubmitSeedPost) {
  const [coordsText, setCoordsText] = React.useState('');
  const [locationName, setLocationName] = React.useState('');
  const [content, setContent] = React.useState('');
  const [topic, setTopic] = React.useState('tin-xom');
  const [extras, setExtras] = React.useState<SeedExtrasForm>(EMPTY_SEED_EXTRAS);
  const [formError, setFormError] = React.useState<string | null>(null);
  const media = useSeedMedia();

  const blocked = blockedReason(coordsText, content, media);
  const canSubmit = blocked === null && !creating;

  const submit = async (): Promise<string | null> => {
    const coords = parseLatLng(coordsText);
    if (!canSubmit || !coords) return null;
    const built = buildSeedExtras(extras);
    setFormError(built.ok ? null : built.error);
    if (!built.ok) return null;
    const name = locationName.trim();
    const id = await onSubmit({
      ...coords,
      ...(name ? { locationName: name } : {}),
      content: content.trim(),
      topic,
      ...(media.uploaded.length ? { media: media.uploaded } : {}),
      ...built.value,
    });
    if (id) {
      setContent('');
      media.clear();
      setExtras({ ...EMPTY_SEED_EXTRAS, postType: extras.postType });
    }
    return id;
  };

  const patchExtras = (patch: Partial<SeedExtrasForm>) => {
    // Đổi loại bài thì câu báo lỗi của loại cũ không còn đúng.
    if (patch.postType) setFormError(null);
    setExtras((current) => ({ ...current, ...patch }));
  };

  return {
    coordsText,
    setCoordsText,
    locationName,
    setLocationName,
    content,
    setContent,
    topic,
    setTopic,
    extras,
    patchExtras,
    media,
    formError,
    blocked,
    canSubmit,
    submit,
  };
}
