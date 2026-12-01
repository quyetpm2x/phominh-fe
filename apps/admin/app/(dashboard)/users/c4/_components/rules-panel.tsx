import { Pill } from '@/components/pill';
import {
  FRAUD_GROUP_LABEL,
  FRAUD_RULES,
  type FraudGroup,
  type FraudSignalType,
} from '@/lib/fraud-signal-rules';

const GROUPS: FraudGroup[] = ['money', 'account', 'engagement'];

// "Quy tắc đang theo dõi": admin biết vì sao 1 tài khoản bị gắn cờ, và những gì hệ thống KHÔNG dò.
export function RulesPanel() {
  const entries = Object.entries(FRAUD_RULES) as [
    FraudSignalType,
    (typeof FRAUD_RULES)[FraudSignalType],
  ][];
  return (
    <details className="group mb-5 rounded-xl border border-stone-200 bg-white shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 text-sm font-semibold text-stone-900">
        Quy tắc đang theo dõi ({entries.length})
        <span className="text-xs font-normal text-stone-500 group-open:hidden">Bấm để xem</span>
      </summary>
      <div className="grid gap-5 border-t border-stone-200 px-5 py-4 md:grid-cols-3">
        {GROUPS.map((group) => (
          <section key={group}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
              {FRAUD_GROUP_LABEL[group]}
            </h3>
            <ul className="flex flex-col gap-3">
              {entries
                .filter(([, rule]) => rule.group === group)
                .map(([type, rule]) => (
                  <li key={type} className="text-sm">
                    <Pill tone={rule.tone}>{rule.label}</Pill>
                    <p className="mt-1 leading-relaxed text-stone-700">{rule.rule}</p>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="border-t border-stone-200 px-5 py-3 text-xs leading-relaxed text-stone-600">
        Chưa dò: ảnh đăng không khớp vị trí (EXIF). &quot;Nhiều tài khoản cùng 1 máy&quot; và
        &quot;cùng IP&quot; chỉ có dữ liệu từ bản app mới (có gửi mã cài đặt và IP lúc mở app).
      </p>
    </details>
  );
}
