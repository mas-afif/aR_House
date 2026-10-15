import assert from 'node:assert/strict';
import test from 'node:test';
import { saveCategory } from './categories.ts';
import type { FinanceSession } from './types.ts';
const session: FinanceSession = { user: { id: 'u', name: 'U', username: 'contoh', role: 'USER' }, accounts: [], savings: [], routines: [], categories: [{ id: 'c', book: 'HOUSE', type: 'EXPENSE', name: 'Lama', color: '#2563eb', active: true }], transactions: [{ id: 't', book: 'HOUSE', type: 'EXPENSE', category: 'Lama', amount: 10, description: 'T', date: '2026-10-01', fromAccount: 'Bank', toAccount: '' }, { id: 's', book: 'STUDIO', type: 'EXPENSE', category: 'Lama', amount: 20, description: 'S', date: '2026-10-01', fromAccount: 'Bank', toAccount: '' }] };
test('rename hanya memperbarui buku dan jenis terkait; duplikat ditolak', () => {
  const changed = saveCategory(session, { ...session.categories[0]!, name: 'Baru' });
  assert.deepEqual(changed.transactions.map((tx) => tx.category), ['Baru', 'Lama']);
  assert.equal(session.transactions[0]!.category, 'Lama');
  assert.throws(() => saveCategory(session, { ...session.categories[0]!, id: 'new' }), /sudah ada/);
  assert.throws(() => saveCategory(session, { ...session.categories[0]!, color: 'invalid' }), /Warna/);
});
