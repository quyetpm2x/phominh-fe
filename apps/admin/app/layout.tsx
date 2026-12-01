import type { Metadata } from 'next';

import './globals.css';
import { AdminRequestStatus } from '@/components/admin-request-status';

export const metadata: Metadata = {
  title: 'Phố Mình Admin',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <AdminRequestStatus />
        {children}
      </body>
    </html>
  );
}
