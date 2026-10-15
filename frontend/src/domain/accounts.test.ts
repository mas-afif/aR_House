import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateBalances } from './accounts.ts';
import type { Account, Transaction } from './types.ts';
const accounts: Account[] = [{ id: '1', name: 'Bank', book: 'HOUSE', openingBalance: 100 }, { id: '2', name: 'Tunai', book: 'HOUSE', openingBalance: 0 }];
const tx: Transaction = { id: 't', date: '2026-10-01', book: 'HOUSE', type: 'TRANSFER', amount: 30, fromAccount: 'Bank', toAccount: 'Tunai', category: 'Transfer', description: 'Contoh' };
test('transfer mempertahankan total saldo dan prive mengurangi akun asal', () => {
  assert.deepEqual(calculateBalances(accounts, [tx]).map((account) => account.balance), [70, 30]);
  assert.deepEqual(calculateBalances(accounts, [tx, { ...tx, type: 'PRIVE', amount: 10 }]).map((account) => account.balance), [60, 30]);
});
