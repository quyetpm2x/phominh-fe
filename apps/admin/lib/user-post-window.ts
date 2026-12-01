export const USER_POST_ROW_HEIGHT = 92;
const OVERSCAN = 3;
/** Mỗi dòng cao cố định 92px, đã gồm đường kẻ. */
export function userPostWindow({
  count,
  columns,
  offset,
  viewport,
}: {
  count: number;
  columns: number;
  offset: number;
  viewport: number;
}) {
  const rows = Math.ceil(count / columns);
  const start = Math.min(rows, Math.max(0, Math.floor(offset / USER_POST_ROW_HEIGHT) - OVERSCAN));
  const end = Math.min(
    rows,
    Math.max(start, Math.ceil((Math.max(0, offset) + viewport) / USER_POST_ROW_HEIGHT) + OVERSCAN),
  );
  return { start, end, height: rows * USER_POST_ROW_HEIGHT };
}
