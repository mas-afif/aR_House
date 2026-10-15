import assert from 'node:assert/strict';
import test from 'node:test';
import { filterTransactions, summarize, validateTransaction } from './finance.ts';
import type { Transaction } from './types.ts';

const transaction: Transaction = { id: '1', date: '2026-10-01', book: 'HOUSE', type: 'INCOME', category: 'Gaji', description: 'Contoh', fromAccount: '', toAccount: 'Rumah · Bank', amount: 100 };

test('ringkasan tidak menghitung transfer dan prive sebagai pengeluaran', () => {
  assert.deepEqual(summarize([
    transaction,
    { ...transaction, type: 'EXPENSE', amount: 30 },
    { ...transaction, type: 'TRANSFER', amount: 20 },
    { ...transaction, type: 'PRIVE', amount: 10 },
  ]), { income: 100, expense: 30, net: 70 });
});

test('filter memisahkan buku, bulan, dan tahun', () => {
  const transactions = [transaction, { ...transaction, id: '2', book: 'STUDIO' as const }, { ...transaction, id: '3', date: '2025-10-01' }, { ...transaction, id: '4', date: '2026-09-01' }];
  assert.deepEqual(filterTransactions(transactions, 'HOUSE', { month: 10, year: 2026 }), [transaction]);
  assert.equal(filterTransactions(transactions, 'ALL', { month: 'ALL', year: 2026 }).length, 3);
  assert.deepEqual(filterTransactions(transactions, 'ALL', { month: 1, year: 2026 }), []);
});


test('validasi menolak transfer ke akun sama, nominal tidak sah, dan tanggal palsu', () => {
  assert.equal(validateTransaction(transaction), null);
  assert.ok(validateTransaction({ ...transaction, type: 'TRANSFER', fromAccount: 'Rumah · Bank', toAccount: 'Rumah · Bank' }));
  assert.ok(validateTransaction({ ...transaction, amount: Infinity }));
  assert.ok(validateTransaction({ ...transaction, date: '2026-02-30' }));
  assert.ok(validateTransaction({ ...transaction, type: 'PRIVE', fromAccount: 'Rumah · Bank' }));
});


test('validasi menggunakan daftar akun dari backend, bukan nama bawaan', () => {
  assert.equal(validateTransaction({ ...transaction, toAccount: 'Rekening Pendidikan' }, ['Rekening Pendidikan']), null);
  assert.ok(validateTransaction({ ...transaction, toAccount: 'Rumah · Bank' }, ['Rekening Pendidikan']));
});
