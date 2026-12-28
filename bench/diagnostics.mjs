import assert from 'node:assert/strict';

export function parseDiagnostics(text) {
  const lines = text.split(/\r?\n/);
  function metric(label, pattern, validate) {
    const matches = lines.filter(line => line.startsWith(label + ':'));
    assert.equal(matches.length, 1, `Expected exactly one ${label} diagnostic`);
    const value = Number(matches[0].slice(label.length + 1).trim().match(pattern)?.[1]);
    assert(validate(value) && value > 0, `Invalid ${label} diagnostic`);
    return value;
  }
  return {
    instantiations: metric('Instantiations', /^(\d+)$/, Number.isSafeInteger),
    checkSeconds: metric('Check time', /^(\d+(?:\.\d+)?)s$/, Number.isFinite),
    memoryKiB: metric('Memory used', /^(\d+)K$/, Number.isSafeInteger),
  };
}
