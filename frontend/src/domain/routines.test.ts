import assert from 'node:assert/strict';
import test from 'node:test';
import { createRoutinePayment, validateRoutine } from './routines.ts';
import type { Routine } from './types.ts';
const routine: Routine = { id: 'r1', description: 'Listrik', category: 'Tagihan', amount: 100, dueDay: 31, fromAccount: 'Rumah · Bank', paymentMode: 'ONLINE', active: true };
test('pembayaran bulan pendek memakai tanggal terakhir dan mencegah pembayaran ganda', () => {
  const tx = createRoutinePayment(routine, [], 2, 2026, 'tx1');
  assert.equal(tx.date, '2026-02-28');
  assert.equal(tx.type, 'EXPENSE');
  assert.equal(tx.book, 'HOUSE');
  assert.throws(() => createRoutinePayment(routine, [tx], 2, 2026, 'tx2'), /sudah dibayar/);
  assert.equal(createRoutinePayment(routine, [tx], 3, 2026, 'tx3').date, '2026-03-31');
});
test('tagihan nonaktif dan periode tidak sah ditolak', () => {
  assert.throws(() => createRoutinePayment({ ...routine, active: false }, [], 2, 2026, 'tx'), /tidak aktif/);
  assert.throws(() => createRoutinePayment(routine, [], 13, 2026, 'tx'), /Periode/);
  assert.throws(() => createRoutinePayment({ ...routine, amount: NaN }, [], 2, 2026, 'tx'), /Nominal/);
});


test('akun tagihan mengikuti metadata dan catatan pembayaran tetap terkait tagihan', () => {
  const custom = { ...routine, fromAccount: 'Rekening Tagihan', note: 'Catatan asli' };
  assert.equal(validateRoutine(custom, ['Rekening Tagihan']), null);
  assert.ok(validateRoutine(custom, ['Akun Lain']));
  const tx = createRoutinePayment(custom, [], 10, 2026, 't', ['Rekening Tagihan']);
  assert.equal(tx.routineId, routine.id);
  assert.equal(tx.fromAccount, 'Rekening Tagihan');
});
