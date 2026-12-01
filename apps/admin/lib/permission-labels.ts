// Khoá không có trong danh mục vẫn hiện bằng chính khoá đó ở nhóm "Khác", không giấu quyền nào.
export interface PermissionMeta {
  permissionKey: string;
  label: string;
  groupName: string;
}

export interface PermissionGroupLabels {
  group: string;
  labels: string[];
}

const OTHER_GROUP = 'Khác';

export function permissionLabelsByGroup(
  keys: readonly string[],
  catalog: readonly PermissionMeta[],
): PermissionGroupLabels[] {
  const byKey = new Map(catalog.map((p) => [p.permissionKey, p]));
  const groups = new Map<string, string[]>();
  for (const p of catalog) if (keys.includes(p.permissionKey)) push(groups, p.groupName, p.label);
  for (const key of keys) if (!byKey.has(key)) push(groups, OTHER_GROUP, key);
  return [...groups].map(([group, labels]) => ({ group, labels }));
}

function push(groups: Map<string, string[]>, group: string, label: string) {
  const list = groups.get(group) ?? [];
  list.push(label);
  groups.set(group, list);
}
