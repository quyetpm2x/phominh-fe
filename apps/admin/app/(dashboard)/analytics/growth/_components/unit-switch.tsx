import { cn } from '@pho-minh/ui';

import type { GrowthUnit } from '@/lib/growth-health-format';

const UNITS: { id: GrowthUnit; label: string }[] = [
  { id: 'week', label: 'Theo tuần' },
  { id: 'month', label: 'Theo tháng' },
];

/** Chọn kỳ gộp số liệu: 12 tuần hoặc 12 tháng gần nhất. */
export function UnitSwitch({
  value,
  onChange,
}: {
  value: GrowthUnit;
  onChange: (unit: GrowthUnit) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Gộp theo"
      className="flex gap-0.5 rounded-lg border border-stone-200 bg-stone-50 p-0.5"
    >
      {UNITS.map((unit) => (
        <button
          key={unit.id}
          type="button"
          aria-pressed={unit.id === value}
          onClick={() => onChange(unit.id)}
          className={cn(
            'rounded-md px-3 py-1.5 text-sm',
            unit.id === value
              ? 'bg-white font-semibold text-stone-900 shadow-[0_1px_2px_rgba(36,5,15,0.1)]'
              : 'text-stone-600 hover:text-stone-900',
          )}
        >
          {unit.label}
        </button>
      ))}
    </div>
  );
}
