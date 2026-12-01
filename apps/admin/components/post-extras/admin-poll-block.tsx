import { Pill } from '@/components/pill';
import {
  pollNewAccountWarning,
  pollOptionPercent,
  pollStatusText,
  type AdminPostPoll,
} from '@/lib/post-extras-format';

// Khối khảo sát trong modal chi tiết bài (chỉ admin thấy): trạng thái, kết quả từng lựa chọn, tổng người bầu và cảnh báo khi
// phần lớn người bầu là tài khoản mới. Bình chọn ẩn danh — ở đây chỉ có số đếm, không có danh sách ai bầu gì.
export function AdminPollBlock({ poll }: { poll: AdminPostPoll }) {
  const warning = pollNewAccountWarning(poll);
  return (
    <section aria-label="Khảo sát" className="rounded-xl border border-stone-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-stone-900">
          Khảo sát · {poll.multiple ? 'chọn nhiều' : 'chọn 1'}
        </h3>
        <Pill tone={poll.closed ? 'neutral' : 'ok'}>{pollStatusText(poll)}</Pill>
      </div>
      <ul className="mt-3 flex flex-col gap-3">
        {poll.options.map((option) => (
          <PollOptionRow key={option.id} option={option} total={poll.totalVoters} />
        ))}
      </ul>
      <p className="mt-3 text-xs text-stone-600">
        {poll.totalVoters === 0
          ? 'Chưa có ai bình chọn.'
          : `${poll.totalVoters.toLocaleString('vi-VN')} người bầu${poll.multiple ? ' · % tính trên số người bầu' : ''}`}
      </p>
      {warning ? (
        <p className="bg-admin-amber-soft text-admin-amber-text mt-2 rounded-lg px-3 py-2 text-xs font-semibold">
          {warning}
        </p>
      ) : null}
    </section>
  );
}

function PollOptionRow({
  option,
  total,
}: {
  option: AdminPostPoll['options'][number];
  total: number;
}) {
  const percent = pollOptionPercent(option.votes, total);
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 break-words text-stone-900">{option.text}</span>
        <span className="shrink-0 text-xs tabular-nums text-stone-600">
          {option.votes.toLocaleString('vi-VN')} phiếu · {percent}%
        </span>
      </div>
      <div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-200">
        <div className="bg-admin-wine h-full rounded-full" style={{ width: `${percent}%` }} />
      </div>
    </li>
  );
}
