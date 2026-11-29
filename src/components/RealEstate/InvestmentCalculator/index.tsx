import * as React from 'react';
import SegmentedControl from '@/components/SegmentedControl';
import Select from '@/components/Select';
import AmountInput from '@/pages/MonthlyReview/AmountInput';
import { rawAmount } from '@/pages/MonthlyReview/amount';
import type { HomeCount, HomeType } from '../TaxCalculator/model';
import { calculateDeedPriceFromLoan, calculateInvestment, type BrokerageBasis, type DeedPriceMode } from './model';
import ProfitChart from './ProfitChart';
import './style.css';

const money = (value: number) => value.toLocaleString('zh-CN', {
  style: 'currency',
  currency: 'CNY',
  maximumFractionDigits: 2,
});

export default function InvestmentCalculator() {
  const [dealPriceText, setDealPriceText] = React.useState('6000000');
  const [deedPriceMode, setDeedPriceMode] = React.useState<DeedPriceMode>('fixed');
  const [deedPriceText, setDeedPriceText] = React.useState('5400000');
  const [principalText, setPrincipalText] = React.useState('3780000');
  const [downPaymentRateText, setDownPaymentRateText] = React.useState('30');
  const [costPriceText, setCostPriceText] = React.useState('4000000');
  const [homeType, setHomeType] = React.useState<HomeType>('resale');
  const [areaText, setAreaText] = React.useState('90');
  const [homeCount, setHomeCount] = React.useState<HomeCount>('first');
  const [monthsHeld, setMonthsHeld] = React.useState('60');
  const [onlyHome, setOnlyHome] = React.useState(true);
  const [brokerageBasis, setBrokerageBasis] = React.useState<BrokerageBasis>('deal');

  const dealPrice = Number(rawAmount(dealPriceText)) || 0;
  const principal = Number(rawAmount(principalText)) || 0;
  const parsedDownPaymentRate = Number(downPaymentRateText);
  const downPaymentRate = Number.isFinite(parsedDownPaymentRate) ? parsedDownPaymentRate : 0;
  const hasLoanInputs = rawAmount(principalText) !== ''
    && downPaymentRateText !== ''
    && Number.isFinite(parsedDownPaymentRate);
  const costPrice = Number(rawAmount(costPriceText)) || 0;
  const area = Number(rawAmount(areaText)) || 0;
  let deedPrice = Number(rawAmount(deedPriceText)) || 0;
  if (deedPriceMode === 'loan') {
    deedPrice = hasLoanInputs ? calculateDeedPriceFromLoan(dealPrice, principal, downPaymentRate) : 0;
  }

  const result = calculateInvestment({
    dealPrice,
    deedPrice,
    costPrice,
    area,
    homeType,
    homeCount,
    monthsHeld: Number(monthsHeld),
    onlyHome,
    brokerageBasis,
  });

  const profitAt = React.useCallback((price: number): number | null => {
    const scenarioDeedPrice = deedPriceMode === 'loan'
      ? calculateDeedPriceFromLoan(price, principal, downPaymentRate)
      : deedPrice;
    if (scenarioDeedPrice <= 0) return null;
    const scenario = calculateInvestment({
      dealPrice: price,
      deedPrice: scenarioDeedPrice,
      costPrice,
      area,
      homeType,
      homeCount,
      monthsHeld: Number(monthsHeld),
      onlyHome,
      brokerageBasis,
    });
    return scenario.valid ? scenario.profit : null;
  }, [
    area,
    brokerageBasis,
    costPrice,
    deedPrice,
    deedPriceMode,
    downPaymentRate,
    homeCount,
    homeType,
    monthsHeld,
    onlyHome,
    principal,
  ]);

  const scaleTenThousand = (value: string) => {
    const amount = Number(rawAmount(value));
    if (!Number.isFinite(amount) || amount <= 0) return rawAmount(value);
    return amount < 10000 ? String(amount * 10000) : rawAmount(value);
  };
  const amountField = (label: string, value: string, setValue: (next: string) => void, formatOnBlur = true) => (
    <label className="tool-field re-investment-field">
      <span>{label}</span>
      <AmountInput
        appearance="native"
        aria-label={label}
        value={value}
        onFocus={(event) => event.currentTarget.select()}
        onClick={(event) => event.currentTarget.select()}
        onChange={(event) => setValue(rawAmount(event.currentTarget.value))}
        onBlur={formatOnBlur ? (event) => setValue(scaleTenThousand(event.currentTarget.value)) : undefined}
      />
    </label>
  );
  const buyerTaxes = result.taxes.filter((tax) => tax.payer === '买方' || tax.payer === '买卖双方');
  const sellerTaxes = result.taxes.filter((tax) => tax.payer === '卖方' || tax.payer === '买卖双方');

  return (
    <main className="re-investment-calculator tool-page">
      <header className="salary-heading">
        <div>
          <div className="salary-eyebrow">房地产 / 投资分析</div>
          <h1>投资计算器</h1>
          <p>按成交价、网签价与持有成本估算交易费用及卖方利润。</p>
        </div>
      </header>
      <div className="salary-notice">
        税费估算沿用税费计算器口径，税费按网签价计算，中介费可选择计费基数。结果仅供交易预算参考，实际费用以主管部门核定为准。
      </div>
      <div className="salary-layout re-investment-layout">
        <section className="salary-panel re-investment-input-panel">
          <h2>01&nbsp;&nbsp;投资参数</h2>
          <SegmentedControl<HomeType>
            aria-label="住房类型"
            value={homeType}
            onChange={setHomeType}
            options={[
              { value: 'resale', label: '二手房' }, { value: 'new', label: '新房' },
            ]}
          />
          <div className="tool-fields re-investment-form">
            {amountField('合同成交价（元）', dealPriceText, setDealPriceText)}
            {amountField('我的成本价（元）', costPriceText, setCostPriceText)}
            <label className="tool-field re-investment-field re-investment-field-wide">
              <span>网签价输入方式</span>
              <SegmentedControl<DeedPriceMode>
                aria-label="网签价输入方式"
                value={deedPriceMode}
                onChange={setDeedPriceMode}
                options={[
                  { value: 'fixed', label: '固定价格' }, { value: 'loan', label: '按贷款' },
                ]}
              />
            </label>
            {deedPriceMode === 'fixed' ? (
              amountField('网签价（元）', deedPriceText, setDeedPriceText)
            ) : (
              <>
                {amountField('贷款本金（元）', principalText, setPrincipalText)}
                <label className="tool-field re-investment-field">
                  <span>首付比例（%）</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={downPaymentRateText}
                    onFocus={(event) => event.currentTarget.select()}
                    onClick={(event) => event.currentTarget.select()}
                    onChange={(event) => /^\d*(?:\.\d*)?$/.test(event.target.value) && setDownPaymentRateText(event.target.value)}
                  />
                </label>
                <div className="re-investment-derived-price">
                  <span>计算网签价</span>
                  <strong>{money(deedPrice)}</strong>
                </div>
              </>
            )}
            <label className="tool-field re-investment-field">
              <span>建筑面积（㎡）</span>
              <input
                type="text"
                inputMode="decimal"
                value={areaText}
                onFocus={(event) => event.currentTarget.select()}
                onClick={(event) => event.currentTarget.select()}
                onChange={(event) => /^\d*(?:\.\d*)?$/.test(event.target.value) && setAreaText(event.target.value)}
              />
            </label>
            <label className="tool-field re-investment-field">
              <span>本次购房后家庭住房套数</span>
              <Select
                aria-label="本次购房后家庭住房套数"
                value={homeCount}
                onChange={(event) => setHomeCount(event.target.value as HomeCount)}
              >
                <option value="first">首套</option>
                <option value="second">二套</option>
                <option value="other">三套及以上 / 不符合优惠条件</option>
              </Select>
            </label>
            {homeType === 'resale' && (
              <>
                <label className="tool-field re-investment-field">
                  <span>卖方持有时间</span>
                  <Select
                    aria-label="卖方持有时间"
                    value={monthsHeld}
                    onChange={(event) => setMonthsHeld(event.target.value)}
                  >
                    <option value="23">不满二</option>
                    <option value="24">满二</option>
                    <option value="60">满五</option>
                  </Select>
                </label>
                <div className="re-investment-seller-options">
                  <label className="tool-field re-investment-field">
                    <span>卖方住房情况</span>
                    <Select
                      aria-label="卖方住房情况"
                      value={onlyHome ? 'sole' : 'not-sole'}
                      onChange={(event) => setOnlyHome(event.target.value === 'sole')}
                    >
                      <option value="sole">家庭唯一住房</option>
                      <option value="not-sole">非家庭唯一住房</option>
                    </Select>
                  </label>
                  <label className="tool-field re-investment-field">
                    <span>中介费设置</span>
                    <Select
                      aria-label="中介费设置"
                      value={brokerageBasis}
                      onChange={(event) => setBrokerageBasis(event.target.value as BrokerageBasis)}
                    >
                      <option value="none">无中介费</option>
                      <option value="deal">按成交价</option>
                      <option value="deed">按网签价</option>
                    </Select>
                  </label>
                </div>
              </>
            )}
          </div>
          {!result.valid && (
          <p className="re-investment-error" role="alert">
            请输入有效的成交价、网签价、成本价和建筑面积。
            {deedPriceMode === 'loan' && (
              ' 贷款本金须大于 0 且小于成交价，首付比例须大于等于 0% 且小于 100%。'
            )}
          </p>
          )}
        </section>

        <section className="salary-results re-investment-results" aria-live="polite">
          <div className="salary-total">
            <span>卖方利润</span>
            <strong>{money(result.valid ? result.profit : 0)}</strong>
            <div className="real-estate-result-meta re-investment-result-meta">
              <p><span>买方费用合计（含房价）</span><b>{money(result.valid ? result.buyerTotal : 0)}</b></p>
              <p><span>卖方费用合计</span><b>{money(result.valid ? result.sellerFees : 0)}</b></p>
            </div>
          </div>
          <div className="salary-panel re-investment-detail-panel">
            <h2>02&nbsp;&nbsp;利润变化与费用明细</h2>
            <ProfitChart
              dealPrice={dealPrice}
              costPrice={costPrice}
              profitAt={(price) => (result.valid ? profitAt(price) : null)}
              disabled={!result.valid || costPrice <= 0}
            />
            <div className="re-investment-breakdown">
              <h3>买方费用</h3>
              <div className="salary-line"><span>房屋成交价</span><b>{money(result.valid ? dealPrice : 0)}</b></div>
              {buyerTaxes.map((tax) => (
                <div className="salary-line" key={`buyer-${tax.name}-${tax.payer}`}>
                  <span>{tax.name}（{tax.rate}）</span>
                  <b>{money(tax.amount)}</b>
                </div>
              ))}
              <div className="salary-line re-investment-subtotal">
                <span>交易费用</span>
                <b>{money(result.valid ? result.buyerFees : 0)}</b>
              </div>
              <div className="salary-line re-investment-subtotal"><span>买方费用合计（含房价）</span><b>{money(result.valid ? result.buyerTotal : 0)}</b></div>
              <h3>卖方费用</h3>
              <div className="salary-line"><span>卖方成本价</span><b>{money(result.valid ? costPrice : 0)}</b></div>
              {sellerTaxes.map((tax) => (
                <div className="salary-line" key={`seller-${tax.name}-${tax.payer}`}>
                  <span>{tax.name}（{tax.rate}）</span>
                  <b>{money(tax.amount)}</b>
                </div>
              ))}
              <div className="salary-line re-investment-subtotal">
                <span>综合成本（成本价 + 卖方费用）</span>
                <b>{money(result.valid ? result.comprehensiveCost : 0)}</b>
              </div>
              <div className="salary-line re-investment-subtotal">
                <span>交易费用</span>
                <b>{money(result.valid ? result.sellerFees : 0)}</b>
              </div>
              <div className="salary-line re-investment-subtotal">
                <span>卖方利润（成交价 - 综合成本）</span>
                <b>{money(result.valid ? result.profit : 0)}</b>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
