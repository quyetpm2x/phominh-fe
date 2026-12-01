import { eventMoment } from '@/lib/post-extras-format';
import { vnLocalToIso, type SeedExtrasForm } from '@/lib/seed-post-input';

// Khối khảo sát / sự kiện trong bản xem trước E1 — dựng từ chính các ô đang nhập, chưa qua kiểm tra giới hạn.
export function SeedExtrasPreview({ extras }: { extras: SeedExtrasForm }) {
  if (extras.postType === 'poll') return <PollPreview extras={extras} />;
  if (extras.postType === 'event') return <EventPreview extras={extras} />;
  return null;
}

function PollPreview({ extras }: { extras: SeedExtrasForm }) {
  const options = extras.pollOptions
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  return (
    <div className="space-y-2">
      {(options.length ? options : ['Lựa chọn 1', 'Lựa chọn 2']).map((option, index) => (
        <div
          key={`${index}-${option}`}
          className={`rounded-xl border border-stone-200 px-3 py-2.5 text-[15px] ${options.length ? 'text-[#1C1917]' : 'text-stone-400'}`}
        >
          {option}
        </div>
      ))}
      <p className="text-[13px] text-[#57534E]">
        {extras.pollMultiple ? 'Chọn nhiều' : 'Chọn 1'} · Kết thúc sau {extras.pollDurationDays}{' '}
        ngày
      </p>
    </div>
  );
}

function EventPreview({ extras }: { extras: SeedExtrasForm }) {
  const startsAt = vnLocalToIso(extras.eventStartsAt);
  return (
    <div className="rounded-2xl border border-stone-200 p-3">
      <div className="text-[17px] font-bold text-[#1C1917]">
        {extras.eventTitle.trim() || <span className="text-stone-400">Tên sự kiện</span>}
      </div>
      <div className="mt-1 text-[15px] text-[#57534E]">
        {startsAt ? eventMoment(startsAt) : 'Chưa chọn giờ bắt đầu'}
      </div>
      <div className="text-[15px] text-[#57534E]">
        {extras.eventPlace.trim() || 'Chưa nhập địa điểm'}
      </div>
    </div>
  );
}
