import Decimal from 'decimal.js';

export function calculateDilutedCost(values: string[]) {
    if (values.some(value => !value.trim())) return { message: '请填写全部四项数据。' };
    if (values.some(value => !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim()))) {
        return { message: '请输入有效数字。' };
    }
    const [cost, shares, tradeCost, tradeShares] = values.map(value => new Decimal(value));
    if (cost.isNegative() || tradeCost.isNegative() || shares.isNegative()) {
        return { message: '当前成本、当前份额和调仓成本不能为负数。' };
    }
    const totalShares = shares.plus(tradeShares);
    if (totalShares.isNegative()) return { message: '卖出份额不能超过当前份额。' };
    if (totalShares.isZero()) return { message: '调仓后份额为 0，无剩余持仓，无法计算摊薄成本。' };
    const dilutedCost = cost.times(shares).plus(tradeCost.times(tradeShares)).div(totalShares);
    return {
        cost: dilutedCost.toFixed(4),
        shares: totalShares.toString(),
        currentProfit: cost.isZero() ? null : tradeCost.minus(cost).div(cost).times(100),
        adjustedProfit: dilutedCost.isZero() ? null : tradeCost.minus(dilutedCost).div(dilutedCost).times(100),
        message: '',
    };
}
