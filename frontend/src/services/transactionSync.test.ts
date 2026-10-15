import assert from 'node:assert/strict';
import test from 'node:test';
import { saveAndRefresh } from './transactionSync.ts';
import type { FinanceSession, Transaction } from '../domain/types.ts';
const tx: Transaction = { id: '', book: 'HOUSE', type: 'INCOME', date: '2026-10-01', category: 'Gaji', description: 'Contoh', fromAccount: '', toAccount: 'Bank', amount: 100 };
const session: FinanceSession = { mode: 'live', user: { id: 'u', username: 'u', name: 'U', role: 'USER' }, transactions: [], accounts: [], categories: [], routines: [], savings: [] };
test('save dipanggil satu kali lalu data dimuat ulang', async () => {
  const calls: string[] = [];
  const result = await saveAndRefresh(tx, { save: async () => { calls.push('save'); }, refresh: async () => { calls.push('refresh'); return session; } });
  assert.deepEqual(calls, ['save', 'refresh']);
  assert.equal(result.session, session);
});
test('simpan berhasil tetapi sync gagal tidak mengulangi penulisan', async () => {
  let writes = 0;
  const result = await saveAndRefresh(tx, { save: async () => { writes++; }, refresh: async () => { throw new Error('offline'); } });
  assert.equal(writes, 1);
  assert.equal(result.status, 'saved');
  assert.equal(result.session, null);
  assert.match(result.message, /Jangan simpan ulang/);
});
test('timeout simpan dilaporkan tidak pasti; penolakan backend tetap dapat diperbaiki', async () => {
  const timeout = new Error('timeout'); timeout.name = 'BridgeTimeoutError';
  const result = await saveAndRefresh(tx, { save: async () => { throw timeout; }, refresh: async () => { throw new Error('tidak boleh dipanggil'); } });
  assert.equal(result.status, 'uncertain');
  await assert.rejects(saveAndRefresh(tx, { save: async () => { throw new Error('Nominal salah'); }, refresh: async () => session }), /Nominal/);
});


test('pembayaran tagihan memakai perlindungan timeout yang sama tanpa retry', async () => {
  let calls = 0;
  const error = new Error('offline'); error.name = 'BridgeTimeoutError';
  const result = await saveAndRefresh({ id: 'r1', month: 10, year: 2026 }, { save: async () => { calls++; throw error; }, refresh: async () => session }, 'Pembayaran tagihan asli');
  assert.equal(calls, 1);
  assert.equal(result.status, 'uncertain');
  assert.match(result.message, /pembayaran tagihan asli mungkin/);
});


test('hapus tidak diulang jika refresh gagal atau status penghapusan tidak pasti', async () => {
  let calls = 0;
  const result = await saveAndRefresh('tx1', { save: async () => { calls++; }, refresh: async () => { throw new Error('offline'); } }, 'Transaksi asli', 'delete');
  assert.equal(calls, 1);
  assert.match(result.message, /sudah dihapus/);
  assert.equal(result.session, null);
  const timeout = new Error('timeout'); timeout.name = 'BridgeTimeoutError';
  const uncertain = await saveAndRefresh('tx1', { save: async () => { throw timeout; }, refresh: async () => session }, 'Transaksi asli', 'delete');
  assert.equal(uncertain.status, 'uncertain');
  assert.match(uncertain.message, /mungkin sudah dihapus/);
});


test('simpan yang sudah berhasil tetap ditandai berhasil ketika sesi habis saat refresh', async () => {
  let writes = 0;
  const expired = new Error('Session berakhir.'); expired.name = 'SessionExpiredError';
  const result = await saveAndRefresh('t', { save: async () => { writes++; }, refresh: async () => { throw expired; } });
  assert.equal(writes, 1);
  assert.equal(result.status, 'saved');
  if (result.status === 'saved') assert.equal(result.authExpired, true);
  assert.match(result.message, /sudah disimpan/);
});
