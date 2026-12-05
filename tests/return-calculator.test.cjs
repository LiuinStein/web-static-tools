const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
  module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText, filename);
};
const { calculateDilutedCost } = require('../src/components/Financial/DilutedCostCalculator/model.ts');

test('calculates current and adjusted profit percentages against the adjustment price', () => {
  const result = calculateDilutedCost(['100.125', '10', '120.5', '10']);
  assert.equal(result.cost, '110.3125');
  assert.equal(result.shares, '20');
  assert.equal(result.currentProfit.toFixed(2), '20.35');
  assert.equal(result.adjustedProfit.toFixed(2), '9.24');
});

test('returns unavailable profit percentages when a cost basis is zero', () => {
  const result = calculateDilutedCost(['0', '10', '120', '10']);
  assert.equal(result.currentProfit, null);
  assert.equal(result.adjustedProfit.toFixed(2), '100.00');
});

test('preserves existing input validation and zero-share handling', () => {
  assert.equal(calculateDilutedCost(['', '1', '2', '3']).message, '请填写全部四项数据。');
  assert.match(calculateDilutedCost(['1', '1', '2', '-1']).message, /份额为 0/);
});
