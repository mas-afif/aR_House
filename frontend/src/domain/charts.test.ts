import assert from 'node:assert/strict';
import test from 'node:test';
import { annualTrend, expenseCategories } from './charts.ts';
import type { Transaction } from './types.ts';
const tx: Transaction = { id: '1', date: '2026-10-01', book: 'HOUSE', type: 'EXPENSE', category: 'Dapur', description: 'T', fromAccount: 'Rumah · Bank', toAccount: '', amount: 100 };
test('tren tahunan memisahkan tahun dan buku serta mengisi bulan kosong', () => {
  const trend = annualTrend([tx, { ...tx, book: 'STUDIO', amount: 200 }, { ...tx, date: '2025-10-01', amount: 300 }, { ...tx, type: 'TRANSFER', amount: 400 }], 'HOUSE', 2026);
  assert.equal(trend.length, 12);
  assert.equal(trend[9]!.expense, 100);
  assert.equal(trend[0]!.expense, 0);
});
test('komposisi kategori menggabungkan nama dan mengecualikan transfer', () => {
  assert.deepEqual(expenseCategories([tx, { ...tx, amount: 50 }, { ...tx, category: 'Listrik', amount: 20 }, { ...tx, type: 'TRANSFER', amount: 200 }]), [{ name: 'Dapur', amount: 150 }, { name: 'Listrik', amount: 20 }]);
  assert.deepEqual(expenseCategories([]), []);
});
