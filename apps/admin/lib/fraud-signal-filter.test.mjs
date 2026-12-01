// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  EMPTY_FRAUD_FILTER,
  countFraudGroups,
  filterFraudSignals,
  fraudTypeOptions,
  isFraudFilterNarrowed,
  withFraudGroup,
} from './fraud-signal-filter.ts';

const user = (name, phoneNumber = null) => ({ name, phoneNumber });
const SIGNALS = [
  { type: 'self_referral', relatedUsers: [user('Nguyễn Văn An', '+84901234567')] }, // money, bad
  { type: 'new_account_payout', relatedUsers: [user('Trần Bình')] }, // money, warn
  { type: 'shared_device', relatedUsers: [user('Lê Đức', '+84988000111'), user('An Khang')] }, // account, warn
  { type: 'comment_attack', relatedUsers: [user('Phạm Hoa')] }, // engagement, bad
];
const f = (patch) => ({ ...EMPTY_FRAUD_FILTER, ...patch });
const types = (list) => list.map((s) => s.type);

test('không lọc gì → giữ nguyên danh sách', () => {
  assert.deepEqual(types(filterFraudSignals(SIGNALS, EMPTY_FRAUD_FILTER)), types(SIGNALS));
  assert.equal(isFraudFilterNarrowed(EMPTY_FRAUD_FILTER), false);
});

test('tìm theo tên không dấu, không phân biệt hoa thường, kể cả "đ"', () => {
  assert.deepEqual(types(filterFraudSignals(SIGNALS, f({ search: 'nguyen van' }))), [
    'self_referral',
  ]);
  assert.deepEqual(types(filterFraudSignals(SIGNALS, f({ search: 'binh' }))), [
    'new_account_payout',
  ]);
  assert.deepEqual(types(filterFraudSignals(SIGNALS, f({ search: 'LE DUC' }))), ['shared_device']);
});

test('tìm theo SĐT dạng nào cũng được, khớp 1 đoạn số', () => {
  for (const search of ['0901 234 567', '+84901234567', '901234'])
    assert.deepEqual(types(filterFraudSignals(SIGNALS, f({ search }))), ['self_referral'], search);
  assert.deepEqual(filterFraudSignals(SIGNALS, f({ search: '0777' })), []);
});

test('lọc nhóm + loại + mức độ', () => {
  assert.deepEqual(types(filterFraudSignals(SIGNALS, f({ group: 'money' }))), [
    'self_referral',
    'new_account_payout',
  ]);
  assert.deepEqual(types(filterFraudSignals(SIGNALS, f({ type: 'shared_device' }))), [
    'shared_device',
  ]);
  assert.deepEqual(types(filterFraudSignals(SIGNALS, f({ severity: 'bad' }))), [
    'self_referral',
    'comment_attack',
  ]);
  assert.equal(isFraudFilterNarrowed(f({ severity: 'warn' })), true);
});

test('số trên tab theo ô tìm + mức độ, không theo tab / loại đang chọn', () => {
  assert.deepEqual(countFraudGroups(SIGNALS, f({ group: 'money', type: 'self_referral' })), {
    all: 4,
    money: 2,
    account: 1,
    engagement: 1,
  });
  assert.deepEqual(countFraudGroups(SIGNALS, f({ severity: 'bad' })), {
    all: 2,
    money: 1,
    account: 0,
    engagement: 1,
  });
});

test('lựa chọn loại theo nhóm; đổi nhóm bỏ loại không thuộc nhóm mới', () => {
  assert.equal(fraudTypeOptions('all').length, 15);
  assert.deepEqual(
    fraudTypeOptions('account').map((o) => o.value),
    [
      '',
      'account_creation_burst',
      'sequential_phone_numbers',
      'shared_device',
      'shared_ip_interaction',
    ],
  );
  const picked = f({ type: 'shared_device' });
  assert.equal(withFraudGroup(picked, 'account').type, 'shared_device');
  assert.equal(withFraudGroup(picked, 'all').type, 'shared_device');
  assert.deepEqual(withFraudGroup(picked, 'money'), f({ group: 'money' }));
});
