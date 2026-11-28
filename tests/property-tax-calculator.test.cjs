const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  module._compile(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, filename);
};
require.extensions['.tsx'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  module._compile(ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
  }).outputText, filename);
};
require.extensions['.css'] = () => {};

const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === '@/components/SegmentedControl' || request === '@/components/Select' ||
      request === '@/pages/MonthlyReview/AmountInput') {
    return () => null;
  }
  if (request === '@/pages/MonthlyReview/amount') {
    return { rawAmount: value => String(value).replace(/[^\d.]/g, '') };
  }
  return originalLoad.call(this, request, parent, isMain);
};

const TaxCalculator = require('../src/components/RealEstate/TaxCalculator/index.tsx').default;
Module._load = originalLoad;

test('tax detail rows use unique keys when both brokerage fees are present', () => {
  const warnings = [];
  const originalError = console.error;
  console.error = (...args) => warnings.push(args.join(' '));
  try {
    renderToStaticMarkup(React.createElement(TaxCalculator));
  } finally {
    console.error = originalError;
  }
  assert.equal(warnings.some(warning => warning.includes('same key')), false);
});
