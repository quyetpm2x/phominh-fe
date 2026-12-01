import { AdminSkeleton } from '@/components/admin-loading';
export default function Loading() {
  return (
    <div className="w-full p-6">
      <AdminSkeleton rows={6} />
    </div>
  );
}
