'use client';

import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { PostDetailModal } from '@/components/post-detail-modal';
import { LocationSection } from '@/components/seed-content/location-section';
import { SeedPostComposer } from '@/components/seed-content/seed-post-composer';
import { SeedPostList } from '@/components/seed-content/seed-post-list';
import { SeedPostPreview } from '@/components/seed-content/seed-post-preview';
import { useAdminResource } from '@/hooks/useAdminResource';
import { PILOT_AREA_OPTIONS_PATH, type PilotAreaOption } from '@/hooks/usePilotAreas';
import { useSeedContent } from '@/hooks/useSeedContent';
import { useSeedLocationPicker } from '@/hooks/useSeedLocationPicker';
import { useSeedPostForm } from '@/hooks/useSeedPostForm';
import { useSeedPostList } from '@/hooks/useSeedPostList';

const NOTICE_MS = 5000;

// Đăng bài khởi động thủ công (tai-lieu-chuc-nang.md #100, ScreenId E1) — cho khu mới chưa đủ người dùng, feed sẽ trống nếu
// không có nội dung ban đầu. Bố cục: soạn bài (trái) + xem trước như trên app (phải), lưới bài đã đăng bên dưới.
export default function ContentOpsE1Page() {
  // Khu thí điểm chỉ là gợi ý chọn nhanh — lấy bản nhẹ (không kèm số liệu, mọi admin đọc được); lỗi thì vẫn nhập toạ độ.
  const pilotAreas = useAdminResource<PilotAreaOption[]>(PILOT_AREA_OPTIONS_PATH);
  const areas = pilotAreas.data ?? (pilotAreas.error ? [] : null);
  const list = useSeedPostList();
  const seed = useSeedContent(list.reload);
  const form = useSeedPostForm(seed.creating, seed.createSeedPost);
  const location = useSeedLocationPicker(form, areas);
  const [freshId, setFreshId] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [openId, setOpenId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const submit = async () => {
    const id = await form.submit();
    if (!id) return;
    setFreshId(id);
    const where = form.locationName.trim();
    setNotice(where ? `Đã đăng tại ${where}.` : 'Đã đăng bài khởi động.');
  };

  return (
    <>
      <AdminError message={seed.error ?? list.error ?? location.error} />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <LocationSection {...location.picker} />
          <SeedPostComposer
            form={form}
            creating={seed.creating}
            notice={notice}
            onSubmit={() => void submit()}
          />
        </div>
        <SeedPostPreview
          content={form.content}
          topic={form.topic}
          media={form.media.items.map((i) => ({ url: i.preview, kind: i.kind }))}
          extras={form.extras}
        />
      </div>
      <div className="mt-6">
        <SeedPostList list={list} freshId={freshId} onOpen={setOpenId} />
      </div>
      {openId ? (
        <PostDetailModal
          postId={openId}
          onClose={(changed) => {
            setOpenId(null);
            if (changed) void list.reload();
          }}
        />
      ) : null}
    </>
  );
}
