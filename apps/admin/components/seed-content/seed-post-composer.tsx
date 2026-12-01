'use client';

import { cn } from '@pho-minh/ui';

import { ComposerToolbar } from './composer-toolbar';
import { MediaThumbs, useMediaDrop } from './media-picker';
import { SEED_AUTHOR_NAME } from './seed-post-preview';
import { StepCard } from './step-card';

import { LoadingButton } from '@/components/admin-loading';
import { AppAvatar } from '@/components/app-avatar';
import { SeedPostExtrasFields } from '@/components/seed-post-extras-fields';
import { TopicSelect } from '@/components/topic-select';
import type { useSeedPostForm } from '@/hooks/useSeedPostForm';
import type { PostType } from '@/lib/post-extras-format';
import { contentCounter } from '@/lib/seed-post-list';

const MAX_CONTENT = 2000;

// Ô chữ chính đổi gợi ý theo loại: nội dung / câu hỏi khảo sát / mô tả sự kiện.
const PLACEHOLDER: Record<PostType, string> = {
  life: 'Viết như một người hàng xóm… VD: “Ngõ mình có ai biết chỗ sửa xe đạp gần đây không?”',
  poll: 'Câu hỏi khảo sát — VD: Tổ mình nên họp vào tối thứ mấy?',
  event: 'Mô tả sự kiện: sự kiện gì, ai nên tham gia, cần mang gì…',
};

type SeedForm = ReturnType<typeof useSeedPostForm>;

// Bước 2 — soạn bài, bố cục như màn soạn bài của app: dòng tác giả + chủ đề, ô chữ lớn không viền, ảnh, khối khảo sát /
// sự kiện, thanh "Thêm vào bài". Kéo-thả ảnh / video vào khung để thêm; ⌘/Ctrl + Enter để đăng.
export function SeedPostComposer({
  form,
  creating,
  notice,
  onSubmit,
}: {
  form: SeedForm;
  creating: boolean;
  /** Câu báo thành công sau khi đăng ("Đã đăng tại …"). */
  notice: string | null;
  onSubmit: () => void;
}) {
  const drop = useMediaDrop(form.media);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      {...drop.handlers}
    >
      <StepCard
        step={2}
        title="Nội dung bài"
        className={cn(drop.dragging && 'ring-primary ring-2')}
      >
        <div className="space-y-3">
          <AuthorRow form={form} />
          <ContentArea form={form} onSubmit={onSubmit} />
          <MediaThumbs media={form.media} />
          <SeedPostExtrasFields value={form.extras} onChange={form.patchExtras} />
          <ComposerToolbar
            media={form.media}
            postType={form.extras.postType}
            onPostType={(postType) => form.patchExtras({ postType })}
          />
          {form.formError ? (
            <p role="alert" className="text-admin-red-text text-sm">
              {form.formError}
            </p>
          ) : null}
        </div>
        <ComposerFooter form={form} creating={creating} notice={notice} />
      </StepCard>
    </form>
  );
}

function AuthorRow({ form }: { form: SeedForm }) {
  return (
    <div className="flex items-center gap-3">
      <AppAvatar name={SEED_AUTHOR_NAME} size={40} />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-stone-900">{SEED_AUTHOR_NAME}</div>
        <div className="mt-1 w-44">
          <TopicSelect compact value={form.topic} onChange={form.setTopic} />
        </div>
      </div>
    </div>
  );
}

function ContentArea({ form, onSubmit }: { form: SeedForm; onSubmit: () => void }) {
  return (
    <textarea
      aria-label="Nội dung bài"
      value={form.content}
      onChange={(e) => form.setContent(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          onSubmit();
        }
      }}
      rows={5}
      maxLength={MAX_CONTENT}
      placeholder={PLACEHOLDER[form.extras.postType]}
      className="block w-full resize-y border-0 bg-transparent p-0 text-lg leading-relaxed text-stone-900 placeholder:text-stone-500 focus:outline-none focus:ring-0"
    />
  );
}

function ComposerFooter({
  form,
  creating,
  notice,
}: {
  form: SeedForm;
  creating: boolean;
  notice: string | null;
}) {
  const counter = contentCounter(form.content.length, MAX_CONTENT);
  return (
    <div className="-mx-5 -mb-4 mt-4 flex flex-wrap items-center gap-3 rounded-b-xl border-t border-stone-200 bg-stone-50 px-5 py-3">
      <p aria-live="polite" className="min-w-0 flex-1 text-xs text-stone-600">
        {notice ? (
          <span className="text-admin-green font-semibold">{notice}</span>
        ) : (
          (form.blocked ?? 'Mẹo: ⌘/Ctrl + Enter để đăng nhanh')
        )}
      </p>
      <span
        className={`text-xs tabular-nums ${counter.near ? 'text-admin-amber-text' : 'text-stone-500'}`}
      >
        {counter.text}
      </span>
      <LoadingButton
        loading={creating}
        type="submit"
        disabled={!form.canSubmit}
        className="bg-primary rounded-lg px-5 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
      >
        {creating ? 'Đang đăng…' : 'Đăng bài khởi động'}
      </LoadingButton>
    </div>
  );
}
