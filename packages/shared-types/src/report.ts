// Khớp enum ReportStatus / ReportTargetType và model Report ở backend (prisma/schema.prisma) — trạng thái cũ
// 'reviewing' | 'resolved' không tồn tại phía backend.
export type ReportStatus = 'pending' | 'reviewed' | 'actioned' | 'dismissed';
export type ReportTargetType = 'post' | 'comment' | 'message';

export interface Report {
  id: string;
  targetType: ReportTargetType;
  postId: string | null;
  commentId: string | null;
  messageId: string | null;
  reporterId: string | null;
  reason: string;
  description: string | null;
  status: ReportStatus;
  reviewedAt: string | null;
  createdAt: string;
}
