import assert from 'node:assert/strict';
import test from 'node:test';
import { categoryPayload } from './categoryPayload.ts';
const category = { id: '', book: 'HOUSE' as const, type: 'EXPENSE' as const, name: ' Dapur ', color: '#AABBCC', active: true };
test('payload kategori sesuai action lama dan menormalisasi nama/warna', () => {
  assert.deepEqual(categoryPayload(category, 'ADMIN'), { id: '', book: 'HOUSE', type: 'EXPENSE', name: 'Dapur', color: '#aabbcc', active: true });
  assert.equal('role' in categoryPayload(category, 'ADMIN'), false);
});
test('pengguna biasa, warna salah, dan Prive Rumah ditolak sebelum request', () => {
  assert.throws(() => categoryPayload(category, 'USER'), /Admin/);
  assert.throws(() => categoryPayload({ ...category, color: 'red' }, 'ADMIN'), /warna/);
  assert.throws(() => categoryPayload({ ...category, type: 'PRIVE' }, 'ADMIN'), /Studio/);
});
