import assert from 'node:assert/strict';
import test from 'node:test';
import { createSavingTransfer, saveSavingPlan, savingSummary } from './savings.ts';
import type { FinanceSession } from './types.ts';
const session: FinanceSession = { user: { id: 'u', name: 'U', username: 'u', role: 'USER' }, routines: [], categories: [], accounts: [{ id: 'a', name: 'Bank', book: 'HOUSE', openingBalance: 0 }, { id: 'b', name: 'Tunai', book: 'HOUSE', openingBalance: 0 }], savings: [{ id: 's', name: 'Dana', percent: 20, fromAccount: 'Bank', toAccount: 'Tunai', active: true }], transactions: [{ id: 't', book: 'HOUSE', type: 'INCOME', date: '2026-10-01', category: 'Gaji', description: 'Gaji', fromAccount: '', toAccount: 'Bank', amount: 1000 }] };
const period = { month: 10 as const, year: 2026 };
test('transfer saving tidak mengurangi dasar target; transfer parsial mengurangi sisa', () => {
  assert.equal(savingSummary(session, period).plans[0]!.target, 200);
  const tx = createSavingTransfer(session, 's', period, 50, 'tx');
  const changed = { ...session, transactions: [...session.transactions, tx] };
  assert.equal(tx.type, 'TRANSFER');
  assert.equal(savingSummary(changed, period).available, 1000);
  assert.equal(savingSummary(changed, period).plans[0]!.remaining, 150);
  assert.throws(() => createSavingTransfer(changed, 's', period, 151, 'tx2'), /sisa target/);
  assert.equal(savingSummary(changed, { month: 11, year: 2026 }).plans[0]!.transferred, 0);
});
test('alokasi berlebih, akun sama, saldo kurang, dan periode semua bulan ditolak', () => {
  assert.throws(() => saveSavingPlan(session, { ...session.savings[0]!, id: 'new', percent: 90 }), /100%/);
  assert.throws(() => saveSavingPlan(session, { ...session.savings[0]!, toAccount: 'Bank' }), /berbeda/);
  assert.throws(() => createSavingTransfer(session, 's', { month: 'ALL', year: 2026 }, 10, 'tx'), /satu bulan/);
  const lowBalance = { ...session, accounts: session.accounts.map((account) => ({ ...account, openingBalance: account.name === 'Bank' ? -990 : 0 })) };
  assert.throws(() => createSavingTransfer(lowBalance, 's', period, 20, 'tx'), /Saldo/);
});
