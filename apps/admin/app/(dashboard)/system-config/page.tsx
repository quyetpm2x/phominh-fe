'use client';

import * as React from 'react';

import { FeedRankingCard } from './feed-ranking-card';
import { HiddenTopics } from './hidden-topics';
import { KillSwitches } from './kill-switches';
import { RewardSettingsCard } from './reward-settings-card';
import { formatConfigNumber, InlineSetting } from './setting-fields';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { Section } from '@/components/section-card';
import { SectionNav } from '@/components/section-nav';
import { useAdminErrorText, useAdminResource } from '@/hooks/useAdminResource';
import { usePendingAction } from '@/hooks/usePendingAction';
import { adminFetch } from '@/lib/adminApi';
import { parseConfigInteger } from '@/lib/config-number';
import type { FeedRankingConfig } from '@/lib/feed-ranking-config';

interface AppConfig {
  messageRequestLimit: number;
  maxAcquaintances: number;
  rewardActivationUsers: number;
  rewardMonthlyPool: number;
  rewardRankPercents: number[];
  minAppVersion: string;
  postsDisabled: boolean;
  pollsDisabled: boolean;
  eventsDisabled: boolean;
  commentsDisabled: boolean;
  messagesDisabled: boolean;
  hiddenTopics: string[];
  feedRanking: FeedRankingConfig;
}

type ConfigKey = keyof AppConfig;

const LIMITS: { key: ConfigKey; label: string; hint: string; suffix: string }[] = [
  {
    key: 'messageRequestLimit',
    label: 'Tin nhắn gửi trước khi được chấp nhận',
    hint: 'Người lạ được gửi tối đa ngần này tin. Từ 1 đến 50.',
    suffix: 'tin',
  },
  {
    key: 'maxAcquaintances',
    label: 'Số người quen tối đa',
    hint: 'Mỗi tài khoản. Từ 1 đến 5.000.',
    suffix: 'người',
  },
  {
    key: 'rewardActivationUsers',
    label: 'Người dùng hoạt động để bắt đầu trả thưởng',
    hint: 'Có hiệu lực từ lần chốt thưởng sau.',
    suffix: 'người',
  },
];

const NAV = [
  { id: 'su-co', label: 'Tắt nhanh khi có sự cố' },
  { id: 'gioi-han', label: 'Giới hạn' },
  { id: 'thuong', label: 'Thưởng Đua Top' },
  { id: 'ung-dung', label: 'Ứng dụng' },
  { id: 'xep-hang', label: 'Xếp hạng Dòng tin' },
];

// Cấu hình đổi ngay không cần phát hành bản mới. Mỗi lần lưu ghi nhật ký cả giá trị cũ và mới (A4); server tự kiểm tra hợp lệ.
export default function SystemConfigPage() {
  const config = useConfigSaver();
  const { data } = config;
  if (config.error) return <AdminError message={config.error} />;
  // Mục lục trái là cố định — hiện ngay; lúc chưa có cấu hình thì chỉ cột phải là khung xương (không nhảy bố cục). Có dữ
  // liệu thì dựng lại mục lục (key) để nó đo vị trí các nhóm vừa xuất hiện.
  return (
    <div className="grid max-w-6xl gap-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:items-start">
      <SectionNav key={data ? 'ready' : 'loading'} label="Nhóm cấu hình" items={NAV} />
      {data ? (
        <ConfigSections data={data} config={config} />
      ) : (
        <div className="min-w-0 max-w-3xl">
          <AdminSkeleton rows={6} />
        </div>
      )}
    </div>
  );
}

function ConfigSections({
  data,
  config,
}: {
  data: AppConfig;
  config: ReturnType<typeof useConfigSaver>;
}) {
  const pendingKey = config.pending;
  return (
    <div aria-busy={!!pendingKey} className="flex min-w-0 max-w-3xl flex-col gap-6">
      <AdminError message={config.saveError} />
      <KillSwitches values={data} pendingKey={pendingKey} save={config.save} />
      <LimitsSection data={data} pendingKey={pendingKey} saveNumber={config.saveNumber} />
      <RewardSettingsCard
        pool={data.rewardMonthlyPool}
        percents={data.rewardRankPercents}
        pendingKey={pendingKey}
        save={config.save}
        saveNumber={config.saveNumber}
      />
      <AppSection data={data} pendingKey={pendingKey} save={config.save} />
      <FeedRankingCard
        value={data.feedRanking}
        saving={pendingKey === 'feedRanking'}
        save={(value) => config.save('feedRanking', value)}
      />
    </div>
  );
}

type SectionProps = { data: AppConfig; pendingKey: string | null };

function LimitsSection({
  data,
  pendingKey,
  saveNumber,
}: SectionProps & { saveNumber: (key: ConfigKey, text: string) => Promise<void> }) {
  return (
    <Section
      id="gioi-han"
      title="Giới hạn"
      description="Ngưỡng áp dụng cho mọi người dùng, đổi là có hiệu lực ngay."
    >
      {LIMITS.map(({ key, label, hint, suffix }) => (
        <InlineSetting
          key={key}
          label={label}
          hint={hint}
          suffix={suffix}
          numeric
          value={formatConfigNumber(data[key] as number)}
          saving={pendingKey === key}
          onSave={(text) => void saveNumber(key, text)}
        />
      ))}
    </Section>
  );
}

function AppSection({
  data,
  pendingKey,
  save,
}: SectionProps & { save: (key: ConfigKey, value: unknown) => Promise<void> }) {
  return (
    <Section
      id="ung-dung"
      title="Ứng dụng"
      description="Phiên bản tối thiểu và chủ đề được chọn khi đăng bài."
    >
      <InlineSetting
        label="Bản app tối thiểu"
        hint="Dạng 1.2.3. Bản thấp hơn sẽ bị yêu cầu cập nhật."
        value={data.minAppVersion}
        saving={pendingKey === 'minAppVersion'}
        onSave={(text) => void save('minAppVersion', text)}
      />
      <HiddenTopics
        value={data.hiddenTopics}
        saving={pendingKey === 'hiddenTopics'}
        save={(value) => save('hiddenTopics', value)}
      />
    </Section>
  );
}

function useConfigSaver() {
  const errorText = useAdminErrorText();
  const { pending, run } = usePendingAction();
  const { data, error, reload } = useAdminResource<AppConfig>('/api/admin/config-entries');
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const save = async (key: ConfigKey, value: unknown) => {
    await run(key, async () => {
      setSaveError(null);
      try {
        await adminFetch(`/api/admin/config-entries/${key}`, {
          method: 'PUT',
          body: JSON.stringify({ value }),
        });
        await reload();
      } catch (err) {
        setSaveError(errorText(err));
      }
    });
  };
  const saveNumber = async (key: ConfigKey, text: string) => {
    const value = parseConfigInteger(text);
    if (value === null) {
      setSaveError('Nhập số nguyên không âm, ví dụ 100 hoặc 50.000.000');
      return;
    }
    await save(key, value);
  };
  return { data, error, saveError, pending, save, saveNumber };
}
