import assert from 'node:assert/strict';
import test from 'node:test';
import { deletionPayload } from './deletionPayload.ts';
test('hapus hanya menerima ID data dan role Admin', () => {
  assert.deepEqual(deletionPayload('deleteTransaction', ' tx1 ', 'ADMIN'), { action: 'deleteTransaction', data: { id: 'tx1' } });
  assert.throws(() => deletionPayload('deleteRoutine', 'r1', 'USER'), /Admin/);
  assert.throws(() => deletionPayload('deleteCategory', '', 'ADMIN'), /ID/);
});
