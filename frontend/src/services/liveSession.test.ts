import assert from 'node:assert/strict';
import test from 'node:test';
import { parseLiveSession } from './liveSession.ts';
const response = { user: { id: 'u', username: 'u', name: 'U', role: 'ADMIN' }, meta: { accounts: [{ id: 'a', book: 'HOUSE', name: 'Rumah · Bank', openingBalance: 100 }], categories: [{ id: 'c', book: 'HOUSE', type: 'EXPENSE', name: 'Dapur', active: true }] }, transactions: { transactions: [{ id: 't', date: '2026-10-01', book: 'HOUSE', type: 'EXPENSE', amount: 10 }] }, routines: [] };
test('adapter data asli tidak menyisipkan data contoh dan mempertahankan nominal', () => {
  const session = parseLiveSession(response);
  assert.equal(session.mode, 'live');
  assert.equal(session.accounts[0]!.openingBalance, 100);
  assert.equal(session.transactions[0]!.amount, 10);
  assert.deepEqual(session.savings, []);
  assert.equal(session.categories[0]!.color, '#2563eb');
});
test('format backend yang salah ditolak', () => {
  assert.throws(() => parseLiveSession({}), /respons/);
  assert.throws(() => parseLiveSession({ ...response, transactions: { transactions: [{ book: 'UNKNOWN', type: 'INCOME' }] } }), /Buku/);
});


test('backend lama tanpa Saving tetap dapat login dan tidak memasukkan data demo', () => {
  assert.equal(parseLiveSession(response).savingsSupported, false);
  const live = parseLiveSession({ ...response, savings: { baseAmount: 100, totalPercent: 10, unallocated: 90, plans: [{ id: 's', name: 'Dana', percent: 10, active: true, fromAccount: 'Bank', toAccount: 'Tabungan', target: 10, transferred: 0, remaining: 10 }] } });
  assert.equal(live.savingsSupported, true);
  assert.equal(live.savings[0]!.id, 's');
});


test('Saving tidak kompatibel tidak memblokir profil, transaksi, dan saldo', () => {
  const session = parseLiveSession({ ...response, savings: { plans: [] } });
  assert.equal(session.mode, 'live');
  assert.equal(session.transactions.length, 1);
  assert.equal(session.savingsSupported, false);
  assert.match(session.savingsError ?? '', /belum kompatibel/);
});
