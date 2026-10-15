import assert from 'node:assert/strict';
import test from 'node:test';
import { cropRectangle } from './photo.ts';

test('crop persegi tetap berada dalam batas foto landscape dan portrait', () => {
  assert.deepEqual(cropRectangle(800, 400, 1, 50, 50), { x: 200, y: 0, size: 400 });
  assert.deepEqual(cropRectangle(400, 800, 2, 100, 100), { x: 200, y: 600, size: 200 });
  assert.deepEqual(cropRectangle(400, 800, 1, -10, 200), { x: 0, y: 400, size: 400 });
  assert.throws(() => cropRectangle(0, 800, 1, 50, 50), /Ukuran/);
});
