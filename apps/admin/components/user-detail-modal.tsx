'use client';
import * as React from 'react';

import { useAnimatedClose } from '@/components/admin-dialog';
import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton, SkeletonBlock } from '@/components/admin-loading';
import { PostDetailModal } from '@/components/post-detail-modal';
import { UserModalTabs } from '@/components/user-modal-tabs';
import { UserProfileCard, UserProfileHeader } from '@/components/user-profile-card';
import { UserActionsMenu } from '@/components/users/user-actions-menu';
import { type UserModalTab } from '@/hooks/useAdminUserModal';
import { useAdminUserDetail, type AdminUserDetail } from '@/hooks/useAdminUsers';
import { useOnUserChanged } from '@/hooks/useUserAction';

// Modal hồ sơ người dùng. Mở / đóng có hiệu ứng (lớp .admin-dialog ở globals.css, tắt khi bật giảm chuyển động); Esc
// hay bấm ra nền khi đang xem 1 bài thì chỉ đóng bài đó.
export function UserDetailModal({
  userId,
  initialTab,
  onClose,
}: {
  userId: string;
  initialTab?: UserModalTab;
  onClose: () => void;
}) {
  const dialog = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();
  const user = useAdminUserDetail(userId);
  const { detail } = user;
  useOnUserChanged(userId, () => void user.reload());
  const [postId, setPostId] = React.useState<string | null>(null);
  const { closing, requestClose } = useAnimatedClose(onClose);
  React.useEffect(() => {
    const element = dialog.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element?.showModal();
    return () => {
      element?.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      data-closing={closing ? '' : undefined}
      onCancel={(event) => {
        // Esc ở hộp thoại con (xác nhận thao tác) cũng nổi lên đây qua cây React — chỉ xử lý Esc của chính modal này.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        if (postId) setPostId(null);
        else requestClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      className="admin-dialog text-foreground backdrop:bg-admin-wine-midnight/60 m-auto w-[min(1080px,calc(100vw-32px))] max-w-none overflow-hidden rounded-2xl border border-stone-200 bg-white p-0 shadow-2xl backdrop:backdrop-blur-sm"
    >
      <div inert={!!postId} className="flex max-h-[90dvh] flex-col">
        <ModalHeader
          detail={detail}
          loading={user.loading}
          titleId={titleId}
          onClose={() => requestClose()}
        />
        <div data-user-modal-scroll className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <ModalBody userId={userId} user={user} initialTab={initialTab} onOpenPost={setPostId} />
        </div>
      </div>
      {postId ? <PostDetailModal postId={postId} onClose={() => setPostId(null)} /> : null}
    </dialog>
  );
}

function ModalHeader(props: {
  detail: AdminUserDetail | null;
  loading: boolean;
  titleId: string;
  onClose: () => void;
}) {
  const { detail, titleId } = props;
  const waiting = !detail && props.loading;
  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-stone-200 px-6 py-5">
      <div className="min-w-0 flex-1">
        {detail ? (
          <UserProfileHeader detail={detail} titleId={titleId} />
        ) : waiting ? (
          <HeaderSkeleton titleId={titleId} />
        ) : (
          <h2 id={titleId} className="py-2 text-xl font-semibold text-stone-900">
            Hồ sơ người dùng
          </h2>
        )}
      </div>
      {detail ? <UserActionsMenu compact user={detail} /> : null}
      {waiting ? <SkeletonBlock label="" className="size-8 rounded-lg" /> : null}
      <CloseButton onClose={props.onClose} />
    </header>
  );
}

/**
 * Đầu modal lúc đang tải hồ sơ: khung xương đúng cỡ ảnh + tên + dòng phụ của UserProfileHeader. Tiêu đề ẩn vẫn đặt tên
 * cho hộp thoại; "Đang tải" do khung xương ở thân modal đọc.
 */
function HeaderSkeleton({ titleId }: { titleId: string }) {
  return (
    <div className="flex items-center gap-4">
      <h2 id={titleId} className="sr-only">
        Hồ sơ người dùng
      </h2>
      <SkeletonBlock label="" className="size-14 flex-none rounded-full" />
      <div className="flex min-w-0 flex-col gap-2">
        <SkeletonBlock label="" className="h-7 w-48 max-w-full" />
        <SkeletonBlock label="" className="h-5 w-72 max-w-full" />
      </div>
    </div>
  );
}

function ModalBody({
  userId,
  user,
  initialTab,
  onOpenPost,
}: {
  userId: string;
  user: ReturnType<typeof useAdminUserDetail>;
  initialTab?: UserModalTab;
  onOpenPost: (id: string) => void;
}) {
  const { detail, error, loading, reload } = user;
  return (
    <>
      <AdminError message={error} />
      {error ? (
        <LoadingButton
          type="button"
          loading={loading}
          onClick={() => void reload()}
          className="mb-4 rounded-lg border border-stone-300 px-4 py-2 text-sm"
        >
          Thử lại
        </LoadingButton>
      ) : null}
      {loading && !detail ? <AdminSkeleton rows={4} /> : null}
      {detail ? (
        <>
          <UserProfileCard detail={detail} />
          <UserModalTabs userId={userId} initialTab={initialTab} onOpenPost={onOpenPost} />
        </>
      ) : null}
    </>
  );
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Đóng hồ sơ người dùng"
      className="grid size-9 flex-none place-items-center rounded-full text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-900"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        className="size-4"
      >
        <path d="m4 4 8 8M12 4l-8 8" />
      </svg>
    </button>
  );
}
