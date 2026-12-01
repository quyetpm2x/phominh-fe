/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const ts = require('typescript');

function setup(enabled) {
  const root = {};
  const element = {
    closest: (selector) => {
      assert.equal(selector, '[data-user-modal-scroll]');
      return root;
    },
  };
  let cleanup;
  const hooks = {
    useRef: () => ({ current: element }),
    useEffect: (effect) => {
      cleanup = effect();
    },
  };
  const { outputText } = ts.transpileModule(
    readFileSync(new URL('../hooks/useUserPostAutoLoad.ts', import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  );
  const compiled = { exports: {} };
  new Function('require', 'module', 'exports', outputText)(() => hooks, compiled, compiled.exports);
  let calls = 0;
  const ref = compiled.exports.useUserPostAutoLoad(enabled, async () => {
    calls++;
  });
  return { root, element, ref, cleanup: () => cleanup?.(), calls: () => calls };
}

test('quan sát đúng vùng cuộn modal, tải gần đáy 360px và dọn callback khi đóng', () => {
  const original = globalThis.IntersectionObserver;
  const instances = [];
  globalThis.IntersectionObserver = class {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      instances.push(this);
    }
    observe(element) {
      this.element = element;
    }
    disconnect() {
      this.disconnected = true;
    }
  };
  try {
    const hook = setup(true);
    const observer = instances[0];
    assert.equal(observer.options.root, hook.root);
    assert.equal(observer.options.rootMargin, '0px 0px 360px 0px');
    assert.equal(observer.element, hook.element);
    observer.callback([{ isIntersecting: false }]);
    assert.equal(hook.calls(), 0);
    observer.callback([{ isIntersecting: true }]);
    assert.equal(hook.calls(), 1);
    hook.cleanup();
    assert.equal(observer.disconnected, true);
    observer.callback([{ isIntersecting: true }]);
    assert.equal(hook.calls(), 1);
  } finally {
    globalThis.IntersectionObserver = original;
  }
});
test('loading, lỗi hoặc hết bài: không tạo observer tải tự động', () => {
  const original = globalThis.IntersectionObserver;
  let calls = 0;
  globalThis.IntersectionObserver = class {
    constructor() {
      calls++;
    }
  };
  try {
    setup(false);
    assert.equal(calls, 0);
  } finally {
    globalThis.IntersectionObserver = original;
  }
});
