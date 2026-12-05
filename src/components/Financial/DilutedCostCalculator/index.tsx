import * as React from 'react';
import { Card, Form } from '@alifd/next';
import AmountInput from '@/pages/MonthlyReview/AmountInput';
import { rawAmount } from '@/pages/MonthlyReview/amount';
import { calculateDilutedCost } from './model';
import './style.css';

function selectAmount(event: React.SyntheticEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    // Wait for AmountInput to restore its editing value before selecting it.
    requestAnimationFrame(() => {
        if (document.activeElement === input) input.select();
    });
}

export default function DilutedCostCalculator() {
    const [values, setValues] = React.useState(['', '', '', '']);
    const result = calculateDilutedCost(values);
    const labels = ['当前成本', '当前份额', '调仓成本', '调仓份额'];
    return <Card free>
        <Card.Header title="摊薄成本计算器" />
        <Card.Content>
            <p>成本按每份单价填写；调仓份额为正数表示买入，为负数表示卖出。不含手续费。</p>
            <Form responsive labelAlign="top">
                {labels.map((label, index) => <Form.Item key={label} colSpan={6} label={label}>
                    <AmountInput
                        appearance="fusion"
                        preserveFraction
                        aria-label={label}
                        value={values[index]}
                        placeholder={index === 3 ? '正数买入，负数卖出' : '请输入' + label}
                        onFocus={selectAmount}
                        onClick={selectAmount}
                        onChange={event => {
                            const value = rawAmount(event.currentTarget.value);
                            setValues(previous => previous.map((item, i) => i === index ? value : item));
                        }}
                    />
                </Form.Item>)}
                <Form.Item colSpan={12}>
                    <output className="dc-result" aria-live="polite">
                        {result.message || <>
                            <span>调仓后摊薄成本：<strong>{result.cost}</strong></span>
                            <span>调仓后总份额：{result.shares}</span>
                            <span>当前盈亏：<strong className={result.currentProfit && result.currentProfit.isPositive() ? 'dc-profit-positive' : result.currentProfit && result.currentProfit.isNegative() ? 'dc-profit-negative' : ''}>
                                {result.currentProfit ? `${result.currentProfit.isPositive() ? '+' : ''}${result.currentProfit.toFixed(2)}%` : '—'}
                            </strong></span>
                            <span>调仓后盈亏：<strong className={result.adjustedProfit && result.adjustedProfit.isPositive() ? 'dc-profit-positive' : result.adjustedProfit && result.adjustedProfit.isNegative() ? 'dc-profit-negative' : ''}>
                                {result.adjustedProfit ? `${result.adjustedProfit.isPositive() ? '+' : ''}${result.adjustedProfit.toFixed(2)}%` : '—'}
                            </strong></span>
                        </>}
                    </output>
                </Form.Item>
            </Form>
            <p>摊薄成本 =（当前成本 × 当前份额 + 调仓成本 × 调仓份额）÷（当前份额 + 调仓份额）</p>
        </Card.Content>
    </Card>;
}
