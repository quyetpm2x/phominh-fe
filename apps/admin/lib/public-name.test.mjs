/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isAnonymous, publicName } from './public-name.ts';

test('đăng tên thật → hiện tên thật, thiếu tên thì tên dự phòng', () => {
  assert.equal(publicName('real_name', 'Kiều Văn Sang', 'Sang Xóm'), 'Kiều Văn Sang');
  assert.equal(publicName('real_name', '  ', null), 'Cư dân Phố Mình');
});

test('đăng ẩn danh → chỉ hiện biệt danh, không bao giờ lộ tên thật', () => {
  assert.equal(publicName('nickname', 'Hoàng Thu Phương', 'Phương Mèo'), 'Phương Mèo');
  assert.equal(publicName('nickname', 'Hoàng Thu Phương', null), 'Hàng xóm ẩn danh');
  assert.equal(isAnonymous('nickname'), true);
  assert.equal(isAnonymous('real_name'), false);
});
