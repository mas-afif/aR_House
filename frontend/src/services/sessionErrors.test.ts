import assert from 'node:assert/strict';
import test from 'node:test';
import { backendError, isSessionExpired } from './sessionErrors.ts';
test('sesi invalid dibedakan dari password salah, izin, dan koneksi terputus', () => {
  assert.ok(isSessionExpired(backendError('Session berakhir. Silakan login ulang.')));
  assert.ok(isSessionExpired(backendError('User tidak aktif atau username berubah.')));
  assert.equal(isSessionExpired(backendError('Username atau password salah.')), false);
  assert.equal(isSessionExpired(backendError('Hanya Admin yang dapat menghapus transaksi.')), false);
  assert.equal(isSessionExpired(new Error('Koneksi timeout.')), false);
});
