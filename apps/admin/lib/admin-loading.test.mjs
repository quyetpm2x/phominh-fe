/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');
const source = readFileSync(new URL('../components/admin-loading.tsx', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS },
});
const componentModule = { exports: {} };
// Biên dịch đúng component dùng trong app, không tạo bản giả của UI.
new Function('require', 'module', 'exports', outputText)(
  require,
  componentModule,
  componentModule.exports,
);
const { LoadingButton, AdminSkeleton } = componentModule.exports;

test('nút đang gửi: disabled, aria-busy và spinner nhưng giữ nguyên nhãn', () => {
  const html = renderToStaticMarkup(React.createElement(LoadingButton, { loading: true }, 'Lưu'));
  assert.match(html, /disabled=""/);
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /motion-safe:animate-spin/);
  assert.match(html, /Lưu/);
});
test('nút chưa gửi: không bị khoá giả; disabled từ validation vẫn có hiệu lực', () => {
  const normal = renderToStaticMarkup(React.createElement(LoadingButton, {}, 'Lưu'));
  assert.doesNotMatch(normal, /disabled=""|animate-spin/);
  const invalid = renderToStaticMarkup(
    React.createElement(LoadingButton, { disabled: true }, 'Lưu'),
  );
  assert.match(invalid, /disabled=""/);
  assert.match(invalid, /aria-busy="false"/);
});
test('skeleton có trạng thái cho screen reader và tôn trọng giảm chuyển động', () => {
  const html = renderToStaticMarkup(React.createElement(AdminSkeleton, { rows: 3 }));
  assert.match(html, /role="status"/);
  assert.match(html, /Đang tải dữ liệu/);
  assert.match(html, /motion-safe:animate-pulse/);
  assert.equal((html.match(/h-9 w-9/g) ?? []).length, 3);
});
