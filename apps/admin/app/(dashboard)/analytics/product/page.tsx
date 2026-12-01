import { ActiveUsersPanel, ContentPanel, RewardsPanel } from './_components/simple-blocks';
import { SocialPanel } from './_components/social-panel';
import { TrustPanel } from './_components/trust-panel';

// Mỗi khối tự tải và có bộ lọc riêng, đổi bộ lọc 1 khối không tải lại khối khác.
export default function AnalyticsProductPage() {
  return (
    <div className="flex flex-col gap-4">
      <ActiveUsersPanel />
      <TrustPanel />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <RewardsPanel />
        <ContentPanel />
      </div>
      <SocialPanel />
    </div>
  );
}
