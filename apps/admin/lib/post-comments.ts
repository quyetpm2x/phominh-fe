// Hàm thuần cho bình luận trong modal chi tiết bài: server trả từng trang bình luận gốc, mỗi gốc kèm trang trả lời (phẳng,
// mọi cấp, cũ trước). Ở đây nối trang, thay 1 luồng vừa làm mới và dựng cây để hiển thị. Test chạy thẳng bằng node --test.

import type { AdminComment, AdminCommentNode, AdminCommentRoot } from '../hooks/useAdminPosts';

export interface CommentList {
  roots: AdminCommentRoot[];
  nextCursor: string | null;
}

/** Nối trang bình luận gốc kế, bỏ luồng đã có (vd luồng bị báo cáo đã chèn lên đầu). */
export function appendRoots(
  list: CommentList,
  page: { items: AdminCommentRoot[]; nextCursor: string | null },
): CommentList {
  const seen = new Set(list.roots.map((root) => root.id));
  return {
    roots: [...list.roots, ...page.items.filter((root) => !seen.has(root.id))],
    nextCursor: page.nextCursor,
  };
}

/** Nối trang trả lời kế vào đúng 1 luồng. */
export function appendReplies(
  list: CommentList,
  rootId: string,
  page: { items: AdminComment[]; nextCursor: string | null },
): CommentList {
  return {
    ...list,
    roots: list.roots.map((root) => {
      if (root.id !== rootId) return root;
      const seen = new Set(root.replies.map((reply) => reply.id));
      return {
        ...root,
        replies: [...root.replies, ...page.items.filter((reply) => !seen.has(reply.id))],
        repliesNextCursor: page.nextCursor,
      };
    }),
  };
}

/** Thay 1 luồng bằng bản server vừa trả (sau ẩn / bỏ ẩn); chưa có trong danh sách thì chèn lên đầu (luồng bị báo cáo). */
export function replaceThread(list: CommentList, thread: AdminCommentRoot): CommentList {
  const has = list.roots.some((root) => root.id === thread.id);
  return {
    ...list,
    roots: has
      ? list.roots.map((root) => (root.id === thread.id ? thread : root))
      : [thread, ...list.roots],
  };
}

export function hasComment(list: CommentList, id: string): boolean {
  return list.roots.some((root) => root.id === id || root.replies.some((reply) => reply.id === id));
}

/** Gốc của 1 bình luận đã tải (chính nó nếu là gốc). */
export function rootOf(list: CommentList, id: string): string | null {
  const root = list.roots.find((item) => item.id === id || item.replies.some((r) => r.id === id));
  return root?.id ?? null;
}

/** Dựng cây 1 luồng. Trả lời có cha chưa tải (hiếm) gắn thẳng dưới gốc để không mất. */
export function threadTree(root: AdminCommentRoot): AdminCommentNode {
  const { replies, ...rest } = root;
  const top: AdminCommentNode = { ...rest, replies: [] };
  const nodes = new Map<string, AdminCommentNode>([[root.id, top]]);
  for (const reply of replies) nodes.set(reply.id, { ...reply, replies: [] });
  for (const reply of replies) {
    const node = nodes.get(reply.id);
    if (!node) continue;
    (nodes.get(reply.parentCommentId ?? '') ?? top).replies.push(node);
  }
  return top;
}
