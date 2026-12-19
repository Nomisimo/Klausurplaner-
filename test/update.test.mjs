import test from 'node:test';
import assert from 'node:assert/strict';
import { compareVersions, neuesteVersion } from '../src/update.js';

test('Versionen vergleichen und neueste passende finden', () => {
  assert.ok(compareVersions('0.2.0-beta.1', '0.2.0-beta.2') < 0);
  assert.ok(compareVersions('0.2.0', '0.2.0-beta.9') > 0);
  assert.ok(compareVersions('v0.10.0', '0.9.3') > 0);
  const list = [
    { tag_name: 'v0.2.0' },
    { tag_name: 'v0.3.0-beta.1', prerelease: true },
    { tag_name: 'v0.4.0', draft: true },
  ];
  assert.equal(neuesteVersion(list, '0.1.0').tag_name, 'v0.2.0');
  assert.equal(neuesteVersion(list, '0.2.0-beta.1').tag_name, 'v0.3.0-beta.1');
});
