/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');
const mocks = {};
function load(file) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  });
  const compiledModule = { exports: {} };
  new Function('require', 'module', 'exports', outputText)(
    (name) => mocks[name] ?? require(name),
    compiledModule,
    compiledModule.exports,
  );
  return compiledModule.exports;
}
let profile;
let page;
mocks['@/hooks/useAdminUsers'] = { useAdminUserDetail: () => profile };
mocks['@/hooks/useAdminUserPosts'] = { useAdminUserPosts: () => page };
mocks['@/components/admin-error'] = load('../components/admin-error.tsx');
mocks['@/components/admin-loading'] = load('../components/admin-loading.tsx');
mocks['@/components/pill'] = {
  Pill: ({ children }) => React.createElement('span', null, children),
};
mocks['@/components/user-activity-card'] = { UserActivityCard: () => null };
mocks['@/components/post-detail-modal'] = { PostDetailModal: () => null };
mocks['@/lib/post-detail-labels'] = load('./post-detail-labels.ts');
mocks['@pho-minh/ui'] = { cn: (...parts) => parts.filter(Boolean).join(' ') };
mocks['@/components/users/user-actions-menu'] = { UserActionsMenu: () => null };
mocks['@/hooks/useUserAction'] = { useOnUserChanged: () => undefined };
mocks['@/hooks/useEnterAnimation'] = { useEnterAnimation: () => undefined };
mocks['@/lib/user-list-format'] = load('./user-list-format.ts');
mocks['@/components/users/user-list-row'] = load('../components/users/user-list-row.tsx');
mocks['@/components/fact-list'] = load('../components/fact-list.tsx');
mocks['@/components/admin-dialog'] = load('../components/admin-dialog.tsx');
mocks['@/components/user-profile-card'] = load('../components/user-profile-card.tsx');
mocks['@/lib/user-post-window'] = load('./user-post-window.ts');
mocks['@/hooks/useUserPostWindow'] = load('../hooks/useUserPostWindow.ts');
mocks['@/hooks/useUserPostAutoLoad'] = load('../hooks/useUserPostAutoLoad.ts');
mocks['@/components/user-posts-panel'] = load('../components/user-posts-panel.tsx');
mocks['@/hooks/useAdminPermissions'] = { useAdminPermissions: () => ({ can: () => true }) };
mocks['@/components/trust-votes-panel'] = { TrustVotesPanel: () => null };
mocks['@/components/user-sessions-panel'] = { UserSessionsPanel: () => null };
mocks['@/components/user-payouts-panel'] = { UserPayoutsPanel: () => null };
mocks['@/components/tab-indicator'] = { TabIndicator: () => null };
mocks['@/components/user-modal-tabs'] = load('../components/user-modal-tabs.tsx');
const { UserDetailModal } = load('../components/user-detail-modal.tsx');
const detail = {
  id: 'u',
  name: 'Cư dân 01',
  phoneNumber: '0901234567',
  realName: 'Cư dân 01',
  nickname: null,
  avatarUrl: null,
  accountStatus: 'active',
  createdAt: '2026-11-16T00:00:00Z',
  trusters: 10,
  trustBadgeLabel: 'Hàng xóm',
  postCount: 1000,
  commentCount: 2,
  reportsReceivedCount: 0,
  reportsSentCount: 0,
};
const post = (index) => ({
  id: `post-${index}`,
  content: `Nội dung bài ${index}`,
  status: 'active',
  createdAt: detail.createdAt,
  displayMode: 'real_name',
  voteCount: 0,
  commentCount: 0,
  imageCount: 0,
  previewUrl: null,
});
const render = () =>
  renderToStaticMarkup(
    React.createElement(UserDetailModal, { userId: 'u', onClose: () => undefined }),
  );

test('mở modal trực tiếp: có dialog và skeleton, không có form nhập lý do', () => {
  profile = { detail: null, loading: true, error: null, reload: async () => undefined };
  const html = render();
  assert.match(html, /<dialog/);
  assert.match(html, /aria-labelledby=/);
  assert.match(html, /Đang tải dữ liệu/);
  assert.doesNotMatch(html, /Nhập lý do|<textarea/);
});
test('cuộn vô hạn: giữ hồ sơ và chỉ render cửa sổ nhỏ dù đã tải 1000 bài', () => {
  profile = { detail, loading: false, error: null };
  page = {
    items: Array.from({ length: 1000 }, (_, index) => post(index)),
    total: 1000,
    hasMore: false,
    error: null,
    loading: false,
    loaded: true,
  };
  const html = render();
  assert.match(html, /0901 234 567/);
  assert.match(html, /1[.,]000 bài/);
  assert.match(html, /Đã xem hết/);
  assert.ok((html.match(/data-post-id=/g) ?? []).length <= 24);
  assert.doesNotMatch(html, /← Trước|Sau →/);
});
test('lỗi bài viết giữ hồ sơ, có nút thử lại và không treo skeleton', () => {
  profile = { detail, loading: false, error: null };
  page = {
    items: [post(0)],
    total: 1000,
    error: 'Không có quyền xem bài viết',
    loading: false,
    loaded: true,
    hasMore: true,
  };
  const html = render();
  assert.match(html, /0901 234 567/);
  assert.match(html, /Không có quyền xem bài viết/);
  assert.match(html, /Thử tải lại bài viết/);
  assert.match(html, /data-post-id=/);
  assert.doesNotMatch(html, /Đang tải dữ liệu/);
});
