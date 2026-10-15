import assert from 'node:assert/strict';
import test from 'node:test';
import { profilePayload } from './profilePayload.ts';
const user = { id: 'u', role: 'ADMIN' as const, username: ' contoh ', name: ' Nama ', photo: 'data:image/jpeg;base64,YQ==' };
test('update profil hanya memuat nama/username dan foto bila berubah', () => {
  assert.deepEqual(profilePayload(user, false), { name: 'Nama', username: 'contoh' });
  assert.deepEqual(profilePayload(user, true), { name: 'Nama', username: 'contoh', photo: user.photo });
  assert.deepEqual(profilePayload({ ...user, photo: '' }, true), { name: 'Nama', username: 'contoh', photo: '' });
  assert.equal('role' in profilePayload(user, true), false);
  assert.equal('password' in profilePayload(user, true), false);
});
test('foto tidak sah dan username invalid ditolak sebelum dikirim', () => {
  assert.throws(() => profilePayload({ ...user, photo: 'https://example.com/photo' }, true), /Foto/);
  assert.throws(() => profilePayload({ ...user, photo: 'data:image/jpeg;base64,' + 'A'.repeat(47000) }, true), /Foto/);
  assert.throws(() => profilePayload({ ...user, username: 'a' }, false), /Username/);
});
