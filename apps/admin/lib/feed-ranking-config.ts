// Khoá app-config `feedRanking` — hệ số xếp hạng Dòng tin v2. Khoảng hợp lệ PHẢI khớp FEED_RANKING_BOUNDS phía server
// (backend/src/modules/app-config/feed-ranking-config.ts); server vẫn tự kiểm tra lại khi lưu.
export type FeedRankingConfig = Record<string, number | Record<string, number>>;

export interface RankingField {
  /** "nhóm.trường", hoặc chỉ "trường" với hệ số đứng riêng (jitter). */
  path: string;
  label: string;
  hint: string;
  min: number;
  max: number;
  integer?: boolean;
}

export interface RankingGroup {
  title: string;
  fields: RankingField[];
}

export function readField(config: FeedRankingConfig, path: string): number | undefined {
  const [group = '', field] = path.split('.');
  const value = config[group];
  return field === undefined ? (value as number) : (value as Record<string, number>)?.[field];
}

// Danh sách ô (FEED_RANKING_FIELDS ở feed-ranking-groups.ts) truyền vào để file này không phụ thuộc dữ liệu nhãn — test chạy
// thẳng bằng node --test.
export function toDraft(
  config: FeedRankingConfig,
  fields: readonly RankingField[],
): Record<string, string> {
  return Object.fromEntries(
    fields.map((field) => [field.path, String(readField(config, field.path) ?? '')]),
  );
}

/** Câu báo lỗi cho 1 ô, null khi hợp lệ. */
export function fieldError(field: RankingField, text: string): string | null {
  const value = Number(text);
  if (text.trim() === '' || !Number.isFinite(value)) return 'Phải là số';
  if (field.integer && !Number.isInteger(value)) return 'Phải là số nguyên';
  if (value < field.min || value > field.max) return `Từ ${field.min} đến ${field.max}`;
  return null;
}

/** Bản nháp (đã hợp lệ) → object đầy đủ gửi lên PUT /api/admin/config-entries/feedRanking. */
export function draftToConfig(
  draft: Record<string, string>,
  fields: readonly RankingField[],
): FeedRankingConfig {
  const config: FeedRankingConfig = {};
  for (const { path } of fields) {
    const [group = '', field] = path.split('.');
    const value = Number(draft[path]);
    if (field === undefined) config[group] = value;
    else
      config[group] = { ...(config[group] as Record<string, number> | undefined), [field]: value };
  }
  return config;
}
