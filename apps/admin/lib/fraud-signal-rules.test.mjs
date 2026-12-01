// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FRAUD_RULES, countByGroup, filterByGroup, fraudRule } from './fraud-signal-rules.ts';

test('đủ 14 loại, loại nào cũng có tên và quy tắc', () => {
  const rules = Object.values(FRAUD_RULES);
  assert.equal(rules.length, 14);
  for (const rule of rules) assert.ok(rule.label && rule.rule);
});

test('fraudRule: loại lạ vẫn có nhãn là chính mã', () => {
  assert.equal(fraudRule('shared_device').label, 'Nhiều tài khoản cùng 1 máy');
  assert.deepEqual(fraudRule('loai_moi'), {
    label: 'loai_moi',
    tone: 'neutral',
    group: 'account',
    rule: '',
  });
});

test('countByGroup / filterByGroup theo nhóm', () => {
  const signals = [
    { type: 'self_referral' },
    { type: 'shared_device' },
    { type: 'comment_attack' },
    { type: 'trust_vote_burst' },
  ];
  assert.deepEqual(countByGroup(signals), { all: 4, money: 1, account: 1, engagement: 2 });
  assert.deepEqual(
    filterByGroup(signals, 'engagement').map((s) => s.type),
    ['comment_attack', 'trust_vote_burst'],
  );
  assert.equal(filterByGroup(signals, 'all').length, 4);
});
