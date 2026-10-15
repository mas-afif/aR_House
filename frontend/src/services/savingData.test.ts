import assert from 'node:assert/strict';
import test from 'node:test';
import { parseSavingData } from './savingData.ts';
const response = { baseAmount: 1000, totalPercent: 20, unallocated: 800, plans: [{ id: 's', name: 'Dana', percent: 20, active: true, fromAccount: 'Bank', toAccount: 'Tabungan', target: 200, transferred: 80, remaining: 120, note: 'Catatan lama' }] };
test('progres dan sisa target menggunakan angka server, tidak dihitung ulang', () => {
  const summary = parseSavingData(response);
  assert.equal(summary.available, 1000);
  assert.equal(summary.plans[0]!.remaining, 120);
  assert.equal(summary.plans[0]!.transferred, 80);
  assert.equal(summary.plans[0]!.note, 'Catatan lama');
});
test('respons Saving hilang atau tidak lengkap ditolak', () => {
  assert.throws(() => parseSavingData(undefined), /belum menyediakan/);
  assert.throws(() => parseSavingData({ ...response, baseAmount: NaN }), /Nominal/);
  assert.throws(() => parseSavingData({ ...response, plans: [{ id: 's' }] }), /lengkap/);
});
