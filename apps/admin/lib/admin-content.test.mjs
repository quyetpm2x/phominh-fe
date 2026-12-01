/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');
const mocks = {
  '@pho-minh/ui': {
    cn: (...values) => values.filter((value) => typeof value === 'string').join(' '),
  },
  '@/hooks/useAdminUserModal': { useAdminUserModal: () => () => {} },
  // Dòng danh sách người dùng kéo theo adminApi (import tương đối mà bộ nạp ở đây không theo được), chỉ cần ảnh đại diện.
  '@/components/users/user-list-row': { UserAvatar: () => null },
};
const cache = new Map();
function load(path) {
  if (cache.has(path)) return cache.get(path);
  const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  });
  const compiledModule = { exports: {} };
  new Function('require', 'module', 'exports', outputText)(
    (name) => {
      if (mocks[name]) return mocks[name];
      if (name.startsWith('@/')) {
        const path = name.slice(2);
        return load(path + (path.startsWith('components/') ? '.tsx' : '.ts'));
      }
      return require(name);
    },
    compiledModule,
    compiledModule.exports,
  );
  cache.set(path, compiledModule.exports);
  return compiledModule.exports;
}

test('moderation renders third-level replies, pinned anonymous comments and their media', () => {
  const { PostDetailBody } = load('components/post-detail-body.tsx');
  const comment = (id, parentCommentId = null) => ({
    id,
    parentCommentId,
    content: `Nội dung ${id}`,
    authorRealName: 'Cư dân',
    authorNickname: null,
    displayMode: 'nickname',
    isPinned: true,
    isHidden: false,
    createdAt: '2026-11-16',
    mediaKind: 'video',
    mediaUrl: 'https://storage.test/video.mp4',
    mediaThumbUrl: 'https://storage.test/thumb.jpg',
  });
  const detail = {
    id: 'post',
    authorId: 'user',
    authorName: 'Người đăng',
    authorNickname: null,
    content: 'Bài đăng',
    topic: 'tin-xom',
    status: 'active',
    createdAt: '2026-11-16',
    displayMode: 'real_name',
    images: [],
    commentCount: 9,
  };
  // Bình luận phân trang: gốc kèm trả lời phẳng (cấp 2, cấp 3), web tự dựng cây; còn trả lời và bình luận gốc chưa tải.
  const root = {
    ...comment('c1'),
    replyCount: 7,
    replies: [comment('c2', 'c1'), comment('c3', 'c2')],
    repliesNextCursor: 'more',
  };
  const comments = {
    list: { roots: [root], nextCursor: 'next' },
    loadingKey: null,
    error: null,
    loadMoreRoots: () => {},
    loadMoreReplies: () => {},
  };
  const html = renderToStaticMarkup(
    React.createElement(PostDetailBody, {
      detail,
      comments,
      pendingCommentId: null,
      onModerateComment: () => {},
    }),
  );
  assert.ok(html.includes('Nội dung c3'));
  assert.ok(html.includes('Xem thêm 5 trả lời'));
  assert.ok(html.includes('Xem thêm bình luận'));
  assert.equal((html.match(/<video /g) ?? []).length, 3);
  assert.ok(html.includes('Đã ghim'));
  assert.ok(html.includes('Ẩn danh'));
});

const EXTRAS_BASE = {
  id: 'post',
  authorId: 'user',
  authorRealName: 'Người đăng',
  authorNickname: null,
  content: 'Họp ngày nào?',
  topic: 'tin-xom',
  status: 'active',
  createdAt: '2026-11-16',
  displayMode: 'real_name',
  images: [],
  commentCount: 0,
};
const renderExtras = (extra) =>
  renderToStaticMarkup(
    React.createElement(load('components/post-detail-body.tsx').PostDetailBody, {
      detail: { ...EXTRAS_BASE, poll: null, event: null, ...extra },
      comments: { list: { roots: [], nextCursor: null }, loadingKey: null, error: null },
      pendingCommentId: null,
      onModerateComment: () => {},
    }),
  );

test('chi tiết bài khảo sát / sự kiện: hiện kết quả, cảnh báo tài khoản mới và người tham gia', () => {
  const render = renderExtras;
  const poll = render({
    poll: {
      multiple: false,
      closesAt: '2026-12-05T12:00:00.000Z',
      closed: false,
      totalVoters: 4,
      newAccountVoters: 3,
      options: [
        { id: 'a', text: 'Thứ Bảy', votes: 3 },
        { id: 'b', text: 'Chủ Nhật', votes: 1 },
      ],
    },
  });
  assert.ok(poll.includes('Đang mở tới 19:00 Thứ Bảy, 5/12/2026'));
  assert.ok(poll.includes('3 phiếu · 75%'));
  assert.ok(poll.includes('3/4 người bầu là tài khoản mới (&lt; 7 ngày)'));
  const event = render({
    event: {
      title: 'Họp tổ dân phố',
      startsAt: '2026-12-05T12:00:00.000Z',
      endsAt: '2026-12-05T14:00:00.000Z',
      placeText: 'Nhà văn hoá tổ 5',
      capacity: 30,
      attendeeCount: 1,
      canceled: true,
      timeEditCount: 2,
      attendeeTotal: 250,
      attendees: [
        {
          id: 'u1',
          name: 'Lan',
          phoneNumber: '+84969534674',
          joinedAt: '2026-11-28T03:00:00.000Z',
        },
      ],
    },
  });
  assert.ok(event.includes('19:00 – 21:00 Thứ Bảy, 5/12/2026'));
  assert.ok(event.includes('Đã huỷ'));
  assert.ok(event.includes('1 / 30 người tham gia'));
  assert.ok(event.includes('Đã đổi giờ 2 lần'));
  assert.ok(event.includes('1 người đầu / 250'));
  assert.ok(event.includes('0969 534 674 · tham gia 10:00 28/11/2026'));
  assert.ok(!render({}).includes('người tham gia'));
});

test('GIF của bài hiện ảnh thật: emoji động đóng gói sẵn hiện từ máy chủ admin, id GIPHY hiện ảnh GIPHY', () => {
  const { AppPostCard } = load('components/app-post-card.tsx');
  const html = renderToStaticMarkup(
    React.createElement(AppPostCard, {
      authorName: 'Lan',
      stats: { votes: 2, comments: 1, views: 9 },
      post: {
        content: 'Chào xóm',
        createdAt: '2026-11-24T08:55:13.000Z',
        topic: 'tin-xom',
        displayMode: 'nickname',
        isLibraryPhoto: true,
        gifId: 'noto1f600',
        likeIcon: 'gif',
        likeGifId: 'remote123',
        images: [],
      },
    }),
  );
  assert.ok(html.includes('/animated-emoji/1f600.webp'));
  assert.ok(html.includes('https://media.giphy.com/media/remote123/200.webp'));
  assert.ok(html.includes('Tin xóm'));
  assert.ok(html.includes('9 lượt xem'));
});
