import assert from 'node:assert/strict';
import test from 'node:test';
import { parseDiagnostics } from './diagnostics.mjs';

const sample = 'Files: 207\r\nInstantiations:  123\r\nMemory used:  500K\r\nCheck time:  1.23s\r\n';

test('reads a single compiler report with explicit units', () => {
  assert.deepEqual(parseDiagnostics(sample), {
    instantiations: 123, memoryKiB: 500, checkSeconds: 1.23,
  });
});

test('rejects incomplete, ambiguous, or truncated measurements', () => {
  assert.throws(() => parseDiagnostics(sample + sample), /Instantiations/);
  assert.throws(() => parseDiagnostics(sample.split('Check time')[0]), /Check time/);
  for (const [from, to] of [
    ['123', '1.1'], ['123', '9007199254740992'], ['123', '0'],
    ['500K', '500M'], ['500K', '500'], ['1.23s', '1.23ms'], ['1.23s', '1.23s extra'],
  ]) assert.throws(() => parseDiagnostics(sample.replace(from, to)), /Invalid/);
});
