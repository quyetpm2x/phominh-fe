// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  bankName,
  formatVnd,
  groupAccountNumber,
  matchesBankSearch,
  manualReviewReasons,
  splitDateTime,
} from './payout-display.ts';

test('bankName ra tên dễ đọc, mã lạ giữ nguyên', () => {
  assert.equal(bankName('TPB'), 'TPBank');
  assert.equal(bankName('vpb'), 'VPBank');
  assert.equal(bankName('XYZ'), 'XYZ');
});

test('groupAccountNumber nhóm 4 số, bỏ khoảng trắng cũ', () => {
  assert.equal(groupAccountNumber('0123456789'), '0123 4567 89');
  assert.equal(groupAccountNumber('0123 456789'), '0123 4567 89');
  assert.equal(groupAccountNumber('1234'), '1234');
});

test('manualReviewReasons: lần rút đầu, từ 2 triệu, cả hai, hoặc không', () => {
  assert.deepEqual(manualReviewReasons({ amount: 20_000, isFirstPayout: true }), ['Lần rút đầu']);
  assert.deepEqual(manualReviewReasons({ amount: 2_000_000, isFirstPayout: false }), [
    'Từ 2 triệu',
  ]);
  assert.deepEqual(manualReviewReasons({ amount: 2_500_000, isFirstPayout: true }), [
    'Lần rút đầu',
    'Từ 2 triệu',
  ]);
  assert.deepEqual(manualReviewReasons({ amount: 1_999_999, isFirstPayout: false }), []);
});

test('formatVnd và splitDateTime theo giờ Việt Nam', () => {
  assert.equal(formatVnd(2_500_000), '2.500.000₫');
  assert.deepEqual(splitDateTime('2026-11-29T01:13:00.000Z'), {
    time: '08:13',
    date: '29/11/2026',
  });
  assert.deepEqual(splitDateTime('2026-11-28T17:30:00.000Z'), {
    time: '00:30',
    date: '29/11/2026',
  });
});

test('matchesBankSearch: tên không dấu, chủ TK, ngân hàng, SĐT mọi dạng', () => {
  const account = {
    userName: 'Lê Hoàng Cường',
    accountHolderName: 'LE HOANG CUONG',
    bankCode: 'VCB',
    userPhoneNumber: '+84399990103',
  };
  assert.equal(matchesBankSearch(account, ''), true);
  assert.equal(matchesBankSearch(account, 'cuong'), true);
  assert.equal(matchesBankSearch(account, 'Cường'), true);
  assert.equal(matchesBankSearch(account, 'vietcom'), true);
  assert.equal(matchesBankSearch(account, '0399990103'), true);
  assert.equal(matchesBankSearch(account, '+8439999'), true);
  assert.equal(matchesBankSearch(account, '01'), false);
  assert.equal(matchesBankSearch(account, 'an'), true);
  assert.equal(matchesBankSearch(account, 'huy'), false);
});
