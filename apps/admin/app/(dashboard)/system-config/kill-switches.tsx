'use client';

import { cn } from '@pho-minh/ui';

import { AdminSwitch } from '@/components/admin-switch';
import { useConfirm } from '@/components/confirm-dialog';
import { Pill } from '@/components/pill';
import { Section } from '@/components/section-card';

export type KillSwitchKey =
  'postsDisabled' | 'pollsDisabled' | 'eventsDisabled' | 'commentsDisabled' | 'messagesDisabled';

const SWITCHES: { key: KillSwitchKey; feature: string; detail: string }[] = [
  { key: 'postsDisabled', feature: 'Đăng bài', detail: 'Chặn đăng bài mới trên toàn hệ thống.' },
  {
    key: 'pollsDisabled',
    feature: 'Tạo khảo sát',
    detail: 'Chặn tạo bài khảo sát mới; khảo sát đang mở vẫn bình chọn được.',
  },
  {
    key: 'eventsDisabled',
    feature: 'Tạo sự kiện',
    detail: 'Chặn tạo bài sự kiện mới; sự kiện đã đăng vẫn tham gia được.',
  },
  {
    key: 'commentsDisabled',
    feature: 'Bình luận',
    detail: 'Chặn bình luận mới trên toàn hệ thống.',
  },
  {
    key: 'messagesDisabled',
    feature: 'Nhắn tin',
    detail: 'Chặn gửi tin nhắn mới trên toàn hệ thống.',
  },
];

// Công tắc khẩn cấp: BẬT = tính năng đang chạy bình thường. Tắt (tạm dừng) phải xác nhận; bật lại thì không cần hỏi.
// Có tính năng đang tạm dừng thì cả khối viền đỏ và đầu khối báo số tính năng đang dừng — nhìn lướt cũng thấy.
export function KillSwitches({
  values,
  pendingKey,
  save,
}: {
  values: Record<KillSwitchKey, boolean>;
  pendingKey: string | null;
  save: (key: KillSwitchKey, disabled: boolean) => Promise<void>;
}) {
  const [confirm, confirmDialog] = useConfirm();
  const paused = SWITCHES.filter(({ key }) => values[key]).length;
  const toggle = async (key: KillSwitchKey, feature: string, running: boolean) => {
    if (!running) {
      const ok = await confirm({
        title: `Tạm dừng ${feature.toLowerCase()} trên toàn hệ thống?`,
        description: 'Người dùng sẽ không thực hiện được thao tác này cho tới khi bật lại.',
        confirmLabel: `Tạm dừng ${feature.toLowerCase()}`,
        tone: 'danger',
      });
      if (!ok) return;
    }
    await save(key, !running);
  };
  return (
    <>
      <Section
        id="su-co"
        title="Tắt nhanh khi có sự cố"
        description="Dùng khi có spam, tấn công hoặc lỗi nghiêm trọng. Có hiệu lực ngay, không cần phát hành bản app mới."
        alert={paused > 0}
        aside={
          <Pill tone={paused ? 'bad' : 'ok'}>
            {paused ? `${paused} tính năng đang tạm dừng` : 'Mọi tính năng đang chạy'}
          </Pill>
        }
      >
        {SWITCHES.map(({ key, feature, detail }) => (
          <KillSwitchRow
            key={key}
            feature={feature}
            detail={detail}
            running={!values[key]}
            busy={pendingKey === key}
            onChange={(next) => void toggle(key, feature, next)}
          />
        ))}
      </Section>
      {confirmDialog}
    </>
  );
}

function KillSwitchRow(props: {
  feature: string;
  detail: string;
  running: boolean;
  busy: boolean;
  onChange: (running: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-stone-900">{props.feature}</p>
        <p className="mt-0.5 text-sm text-stone-600">{props.detail}</p>
      </div>
      <span
        className={cn(
          'hidden text-sm font-semibold sm:inline',
          props.running ? 'text-admin-green' : 'text-admin-red-text',
        )}
      >
        {props.running ? 'Đang chạy' : 'Đang tạm dừng'}
      </span>
      <AdminSwitch
        checked={props.running}
        label={`Cho phép ${props.feature.toLowerCase()}`}
        disabled={props.busy}
        onChange={props.onChange}
      />
    </div>
  );
}
