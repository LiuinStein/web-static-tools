import { calculatePropertyTaxes, type HomeCount, type HomeType, type TaxItem } from '../TaxCalculator/model';

export type DeedPriceMode = 'fixed' | 'loan';
export type BrokerageBasis = 'none' | 'deal' | 'deed';

export interface InvestmentInputs {
  dealPrice: number;
  deedPrice: number;
  costPrice: number;
  area: number;
  homeType: HomeType;
  homeCount: HomeCount;
  monthsHeld: number;
  onlyHome: boolean;
  brokerageBasis: BrokerageBasis;
}

export interface InvestmentResult {
  valid: boolean;
  deedPrice: number;
  taxes: TaxItem[];
  buyerFees: number;
  sellerFees: number;
  buyerTotal: number;
  comprehensiveCost: number;
  profit: number;
}

export function findProfitBreakeven(
  minPrice: number,
  maxPrice: number,
  profitAt: (dealPrice: number) => number | null,
  fallbackPrice: number,
): number {
  const sampleCount = 100;
  const samples = Array.from({ length: sampleCount + 1 }, (_, index) => {
    const price = minPrice + (maxPrice - minPrice) * index / sampleCount;
    return { price, profit: profitAt(price) };
  });
  const validSamples = samples.filter((sample): sample is { price: number; profit: number } =>
    sample.profit !== null && Number.isFinite(sample.profit));
  const roots: number[] = validSamples
    .filter((sample) => sample.profit === 0)
    .map((sample) => sample.price);

  for (let index = 1; index < samples.length; index += 1) {
    const leftSample = samples[index - 1];
    const rightSample = samples[index];
    if (leftSample.profit === null || rightSample.profit === null
      || !Number.isFinite(leftSample.profit) || !Number.isFinite(rightSample.profit)) continue;
    if ((leftSample.profit < 0 && rightSample.profit > 0)
      || (leftSample.profit > 0 && rightSample.profit < 0)) {
      let leftPrice = leftSample.price;
      let rightPrice = rightSample.price;
      let leftProfit = leftSample.profit;
      for (let iteration = 0; iteration < 40; iteration += 1) {
        const middlePrice = (leftPrice + rightPrice) / 2;
        const middleProfit = profitAt(middlePrice);
        if (middleProfit === null || !Number.isFinite(middleProfit)) break;
        if (Math.abs(middleProfit) < 0.005) {
          leftPrice = middlePrice;
          rightPrice = middlePrice;
          break;
        }
        if ((leftProfit < 0) === (middleProfit < 0)) {
          leftPrice = middlePrice;
          leftProfit = middleProfit;
        } else {
          rightPrice = middlePrice;
        }
      }
      roots.push((leftPrice + rightPrice) / 2);
    }
  }

  if (roots.length) {
    return roots.reduce((nearest, price) => {
      return Math.abs(price - fallbackPrice) < Math.abs(nearest - fallbackPrice) ? price : nearest;
    });
  }
  if (validSamples.length) {
    return validSamples.reduce((nearest, sample) => {
      return Math.abs(sample.profit) < Math.abs(nearest.profit) ? sample : nearest;
    }).price;
  }
  return Math.min(maxPrice, Math.max(minPrice, fallbackPrice));
}

export function calculateDeedPriceFromLoan(dealPrice: number, principal: number, downPaymentRate: number): number {
  if (dealPrice <= 0 || principal <= 0 || principal >= dealPrice || downPaymentRate < 0 || downPaymentRate >= 100) return 0;
  return (dealPrice - principal) / (1 - downPaymentRate / 100);
}

export function calculateInvestment(input: InvestmentInputs): InvestmentResult {
  const valid = input.dealPrice > 0
    && input.deedPrice > 0
    && input.costPrice >= 0
    && input.area > 0;
  const taxes = valid ? calculatePropertyTaxes({
    homeType: input.homeType,
    price: input.deedPrice,
    area: input.area,
    homeCount: input.homeCount,
    monthsHeld: input.monthsHeld,
    onlyHome: input.onlyHome,
    originalPrice: input.costPrice,
    stampRelief: true,
    includeBrokerage: input.brokerageBasis !== 'none',
    brokeragePrice: input.brokerageBasis === 'deed' ? input.deedPrice : input.dealPrice,
    brokerageBasis: input.brokerageBasis === 'deed' ? 'deed' : 'deal',
  }) : [];
  const buyerFees = taxes
    .filter((tax) => tax.payer === '买方' || tax.payer === '买卖双方')
    .reduce((sum, tax) => sum + tax.amount, 0);
  const sellerFees = taxes
    .filter((tax) => tax.payer === '卖方' || tax.payer === '买卖双方')
    .reduce((sum, tax) => sum + tax.amount, 0);
  const comprehensiveCost = input.costPrice + sellerFees;
  return {
    valid,
    deedPrice: valid ? input.deedPrice : 0,
    taxes,
    buyerFees,
    sellerFees,
    buyerTotal: input.dealPrice + buyerFees,
    comprehensiveCost,
    profit: input.dealPrice - comprehensiveCost,
  };
}
