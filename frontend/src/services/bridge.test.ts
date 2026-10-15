import assert from 'node:assert/strict';
import test from 'node:test';
import { isAppsScriptOrigin } from './bridge.ts';
test('origin pesan hanya menerima host Apps Script HTTPS', () => {
  assert.ok(isAppsScriptOrigin('https://script.google.com'));
  assert.ok(isAppsScriptOrigin('https://script.googleusercontent.com'));
  assert.ok(isAppsScriptOrigin('https://abc-script.googleusercontent.com'));
  assert.equal(isAppsScriptOrigin('http://script.google.com'), false);
  assert.equal(isAppsScriptOrigin('https://script.google.com.evil.example'), false);
  assert.equal(isAppsScriptOrigin('https://evil.googleusercontent.com'), false);
  assert.equal(isAppsScriptOrigin('null'), false);
});
