'use client';

import { cn } from '@pho-minh/ui';

import { LoadingSpinner, SkeletonBlock } from '@/components/admin-loading';
import { AdminSelect } from '@/components/admin-select';
import { FilterChips } from '@/components/filter-chips';
import { FIELD } from '@/lib/field-styles';
import {
  isFiltering,
  type UserJoinedFilter,
  type UserListFilter,
  type UserSort,
  type UserStatusFilter,
} from '@/lib/user-list-query';

const STATUS: { value: UserStatusFilter; label: string }[] = [
  { value: 'all', label: 'Mọi trạng thái' },
  { value: 'active', label: 'Hoạt động' },
  { value: 'restricted', label: 'Hạn chế' },
  { value: 'banned', label: 'Đã khoá' },
];
const JOINED: { value: UserJoinedFilter; label: string }[] = [
  { value: 'all', label: 'Tham gia: mọi lúc' },
  { value: '7d', label: 'Tham gia 7 ngày qua' },
  { value: '30d', label: 'Tham gia 30 ngày qua' },
];
const SORTS: { value: UserSort; label: string }[] = [
  { value: 'newest', label: 'Mới tham gia trước' },
  { value: 'oldest', label: 'Tham gia lâu nhất' },
  { value: 'trusters', label: 'Nhiều người tin tưởng' },
  { value: 'posts', label: 'Nhiều bài đăng' },
];

// Thanh công cụ C1: hàng trên tìm chữ + sắp xếp; hàng dưới lọc trạng thái, thời gian tham gia, cộng tác viên + số kết
// quả + "Xoá bộ lọc". Mọi lọc / sắp xếp chạy ở server.
export function UserListToolbar(props: {
  filter: UserListFilter;
  onChange: (patch: Partial<UserListFilter>) => void;
  onReset: () => void;
  loading: boolean;
  /** Tổng đã định dạng ("1.234", "hơn 10.000"…); null = chưa có (đang tải lần đầu hoặc tải lỗi). */
  totalText: string | null;
  /** Lần tải đầu bị lỗi — không còn gì để chờ, bỏ khung xương của tổng. */
  failed: boolean;
}) {
  const { filter, onChange } = props;
  const filtering = isFiltering(filter);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <SearchField
          value={filter.query}
          loading={props.loading}
          onChange={(query) => onChange({ query })}
        />
        <AdminSelect
          ariaLabel="Sắp xếp"
          className="w-56"
          value={filter.sort}
          onChange={(value) => onChange({ sort: value as UserSort })}
          options={SORTS}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <FilterChips
          label="Lọc theo trạng thái"
          value={filter.status}
          options={STATUS}
          onChange={(status) => onChange({ status })}
        />
        <AdminSelect
          ariaLabel="Lọc theo thời gian tham gia"
          size="sm"
          className="w-52"
          value={filter.joined}
          onChange={(value) => onChange({ joined: value as UserJoinedFilter })}
          options={JOINED}
        />
        <button
          type="button"
          aria-pressed={filter.collaborator}
          onClick={() => onChange({ collaborator: !filter.collaborator })}
          className={cn(
            'rounded-md px-3 py-1.5 text-xs',
            filter.collaborator
              ? 'bg-primary font-semibold text-white'
              : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50',
          )}
        >
          Chỉ cộng tác viên
        </button>
        <ResultCount {...props} filtering={filtering} />
      </div>
    </div>
  );
}

function ResultCount(props: {
  totalText: string | null;
  failed: boolean;
  filtering: boolean;
  onReset: () => void;
}) {
  if (props.totalText === null) {
    return props.failed ? null : (
      <SkeletonBlock label="Đang tải số người dùng" className="ml-auto h-5 w-28" />
    );
  }
  return (
    <p aria-live="polite" className="ml-auto flex items-center gap-3 text-sm text-stone-600">
      <span>
        <span className="font-semibold tabular-nums text-stone-900">{props.totalText}</span>{' '}
        {props.filtering ? 'người khớp' : 'người dùng'}
      </span>
      {props.filtering ? (
        <button
          type="button"
          onClick={props.onReset}
          className="text-primary font-medium underline-offset-4 hover:underline"
        >
          Xoá bộ lọc
        </button>
      ) : null}
    </p>
  );
}

function SearchField(props: {
  value: string;
  loading: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative min-w-72 flex-1">
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-600"
      >
        <circle cx="9" cy="9" r="5.5" />
        <path d="m13.5 13.5 3 3" />
      </svg>
      <input
        type="search"
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        aria-label="Tìm người dùng theo SĐT, tên thật hoặc biệt danh"
        placeholder="Tìm theo SĐT, tên thật hoặc biệt danh"
        className={cn(FIELD, 'pl-9 pr-9')}
      />
      {props.loading ? (
        <LoadingSpinner className="absolute right-3 top-1/2 -translate-y-1/2" />
      ) : null}
    </div>
  );
}
