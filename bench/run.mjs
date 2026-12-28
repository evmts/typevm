import { parseDiagnostics } from './diagnostics.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const tsc = require.resolve('typescript/bin/tsc');
const typescript = require('typescript/package.json').version;

function measure() {
  const diagnostics = execFileSync(process.execPath, [
    tsc, '-p', 'bench', '--noEmit', '--extendedDiagnostics', '--pretty', 'false',
  ], { encoding: 'utf8' });
  return parseDiagnostics(diagnostics);
}

const warmup = measure();
const samples = Array.from({ length: 5 }, measure);
for (const result of samples) assert.equal(result.instantiations, warmup.instantiations);
const seconds = samples.map(s => s.checkSeconds).sort((a, b) => a - b);
console.log(JSON.stringify({
  node: process.version, typescript, platform: process.platform, arch: process.arch,
  instantiations: warmup.instantiations, medianSeconds: seconds[2],
  minSeconds: seconds[0], maxSeconds: seconds[4], samples,
}));
