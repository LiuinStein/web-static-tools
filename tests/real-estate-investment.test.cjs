const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  module._compile(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, filename);
};

const {
  calculateDeedPriceFromLoan,
  calculateInvestment,
  findProfitBreakeven,
} = require('../src/components/RealEstate/InvestmentCalculator/model.ts');

const assertClose = (actual, expected, tolerance = 1e-8) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be within ${tolerance} of ${expected}`);
};

test('loan inputs derive deed price from the deal-price funding gap', () => {
  assertClose(calculateDeedPriceFromLoan(6000000, 3780000, 30), 3171428.5714285714);
  assert.equal(calculateDeedPriceFromLoan(6000000, 0, 30), 0);
  assert.equal(calculateDeedPriceFromLoan(6000000, 6000000, 30), 0);
  assert.equal(calculateDeedPriceFromLoan(6000000, 1000000, 100), 0);
});

test('chart default selects the nearest zero-profit price in the displayed range', () => {
  assertClose(findProfitBreakeven(3600000, 5200000, price => price - 4600000, 6000000), 4600000);
  assertClose(findProfitBreakeven(0, 200, price => (price - 30) * (price - 170), 160), 170);
  assert.equal(findProfitBreakeven(0, 100, () => null, 120), 100);
});

test('investment uses deed price for tax and chosen price basis for both brokerage fees', () => {
  const input = {
    dealPrice: 6000000,
    deedPrice: 5000000,
    costPrice: 4000000,
    area: 90,
    homeType: 'resale',
    homeCount: 'first',
    monthsHeld: 23,
    onlyHome: false,
    brokerageBasis: 'deal',
  };
  const byDealPrice = calculateInvestment(input);
  assert.equal(byDealPrice.valid, true);
  assert.equal(byDealPrice.taxes.find(tax => tax.name === '契税').amount, 50000);
  assert.equal(byDealPrice.taxes.filter(tax => tax.name === '中介费').every(tax => tax.amount === 60000), true);
  assert.equal(byDealPrice.taxes.find(tax => tax.name === '中介费').rate, '成交价 × 1%');
  assert.equal(byDealPrice.buyerFees, 110000);
  assert.equal(byDealPrice.buyerTotal, 6110000);
  assert.equal(byDealPrice.sellerFees, 145631.06796116506 + 170873.786407767 + 60000);
  assertClose(byDealPrice.profit, input.dealPrice - input.costPrice - byDealPrice.sellerFees);

  const byDeedPrice = calculateInvestment({ ...input, brokerageBasis: 'deed' });
  assert.equal(byDeedPrice.taxes.filter(tax => tax.name === '中介费').every(tax => tax.amount === 50000), true);
  assert.equal(byDeedPrice.taxes.find(tax => tax.name === '中介费').rate, '网签价 × 1%');
  assertClose(byDeedPrice.sellerFees, byDealPrice.sellerFees - 10000);
});

test('brokerage label follows selected basis even when deal and deed prices match', () => {
  const taxes = calculateInvestment({
    dealPrice: 5000000,
    deedPrice: 5000000,
    costPrice: 4000000,
    area: 90,
    homeType: 'resale',
    homeCount: 'first',
    monthsHeld: 60,
    onlyHome: true,
    brokerageBasis: 'deal',
  });
  assert.equal(taxes.taxes.find(tax => tax.name === '中介费').rate, '成交价 × 1%');
});

test('invalid inputs do not produce tax rows', () => {
  const result = calculateInvestment({
    dealPrice: 0,
    deedPrice: 5000000,
    costPrice: 4000000,
    area: 90,
    homeType: 'resale',
    homeCount: 'first',
    monthsHeld: 60,
    onlyHome: true,
    brokerageBasis: 'none',
  });
  assert.equal(result.valid, false);
  assert.deepEqual(result.taxes, []);
});

test('no brokerage option excludes buyer and seller brokerage fees', () => {
  const result = calculateInvestment({
    dealPrice: 6000000,
    deedPrice: 5000000,
    costPrice: 4000000,
    area: 90,
    homeType: 'resale',
    homeCount: 'first',
    monthsHeld: 60,
    onlyHome: true,
    brokerageBasis: 'none',
  });
  assert.equal(result.taxes.some(tax => tax.name === '中介费'), false);
});
