import { BarList } from '@/app/(dashboard)/analytics/_components/bar-list';
import { ReportPanel } from '@/app/(dashboard)/analytics/_components/report-panel';
import type { UserActivityOverview } from '@/hooks/useUserActivityOverview';
import { formatCount } from '@/lib/number-format';
import {
  ACTIVE_DAYS_LABEL,
  PLATFORM_LABEL,
  SESSION_LENGTH_LABEL,
  durationLabel,
  percentOf,
} from '@/lib/user-activity-format';

function rows(items: { key: string; count: number }[], labels: Record<string, string>) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const max = Math.max(1, ...items.map((item) => item.count));
  return items.map((item) => ({
    label: labels[item.key] ?? item.key,
    value: `${formatCount(item.count)} · ${percentOf(item.count, total)}`,
    ratio: item.count / max,
  }));
}

export function ActivityBreakdowns({ data, days }: { data: UserActivityOverview; days: number }) {
  const closed = data.sessionLengths.reduce((sum, item) => sum + item.count, 0);
  const returning = data.activeDays
    .filter((b) => b.key !== '1')
    .reduce((sum, b) => sum + b.count, 0);
  const known = Math.min(
    data.activeUserCount,
    data.platforms.filter((p) => p.platform !== 'unknown').reduce((sum, p) => sum + p.users, 0),
  );
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ReportPanel
        title="Độ thường xuyên"
        description={`Mỗi người mở app bao nhiêu ngày trong ${days} ngày qua.`}
        aside={
          <Headline
            value={percentOf(returning, data.activeUserCount)}
            caption="quay lại từ 2 ngày"
          />
        }
      >
        <BarList items={rows(data.activeDays, ACTIVE_DAYS_LABEL)} empty="Chưa có ai mở app." />
      </ReportPanel>
      <ReportPanel
        title="Thời lượng mỗi lượt"
        description={`Tính trên ${formatCount(closed)} lượt đã đóng; ${formatCount(data.unclosedSessions)} lượt app bị tắt ngang không biết thời lượng nên không tính.`}
        aside={
          <Headline
            value={
              data.medianSessionMinutes === null ? '—' : durationLabel(data.medianSessionMinutes)
            }
            caption={`trung vị mỗi lượt · ${data.medianSampleDays} ngày cuối kỳ`}
          />
        }
      >
        <BarList
          items={rows(data.sessionLengths, SESSION_LENGTH_LABEL)}
          empty="Chưa có lượt nào đã đóng."
        />
      </ReportPanel>
      <ContributorsPanel data={data} />
      <ReportPanel
        title="Thiết bị"
        description="Số người theo hệ điều hành; 1 người dùng cả 2 thì tính ở cả 2. Bản app cũ chưa gửi thông tin này."
        aside={
          <Headline value={percentOf(known, data.activeUserCount)} caption="đã biết thiết bị" />
        }
      >
        <BarList
          items={rows(
            data.platforms.map((p) => ({ key: p.platform, count: p.users })),
            PLATFORM_LABEL,
          )}
          empty="Chưa có dữ liệu thiết bị."
        />
      </ReportPanel>
    </div>
  );
}

function ContributorsPanel({ data }: { data: UserActivityOverview }) {
  const active = data.activeUserCount;
  const { posters, commenters, creators } = data.contributors;
  const items = [
    { label: 'Có đăng bài', count: posters },
    { label: 'Có bình luận', count: commenters },
    { label: 'Chỉ xem, không đăng gì', count: Math.max(0, active - creators) },
  ];
  return (
    <ReportPanel
      title="Tham gia nội dung"
      description="Trong số người hoạt động, bao nhiêu người có đăng bài / bình luận trong kỳ."
      aside={<Headline value={percentOf(creators, active)} caption="có đăng bài hoặc bình luận" />}
    >
      <BarList
        empty="Chưa có ai hoạt động."
        items={items.map((item) => ({
          label: item.label,
          value: `${formatCount(item.count)} · ${percentOf(item.count, active)}`,
          ratio: active > 0 ? item.count / active : 0,
        }))}
      />
    </ReportPanel>
  );
}

function Headline({ value, caption }: { value: string; caption: string }) {
  return (
    <div className="text-right">
      <div className="text-2xl font-semibold tabular-nums tracking-tight text-stone-900">
        {value}
      </div>
      <div className="text-xs text-stone-600">{caption}</div>
    </div>
  );
}
