import * as React from 'react';
import { findProfitBreakeven } from './model';

interface ProfitChartProps {
  dealPrice: number;
  costPrice: number;
  profitAt: (dealPrice: number) => number | null;
  disabled?: boolean;
}

const initialChartWidth = 640;
const chartHeight = 250;
const plot = { left: 64, right: 18, top: 16, bottom: 38 };
const pointCount = 31;

const money = (value: number) => {
  const normalized = Math.abs(value) < 0.5 ? 0 : value;
  return normalized.toLocaleString('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    maximumFractionDigits: 0,
  });
};

export default function ProfitChart({ dealPrice, costPrice, profitAt, disabled = false }: ProfitChartProps) {
  const chartContainerRef = React.useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = React.useState(initialChartWidth);
  const minPrice = costPrice * 0.9;
  const maxPrice = costPrice * 1.3;
  const priceRange = maxPrice - minPrice;
  const sliderMin = Math.round(minPrice);
  const sliderMax = Math.round(maxPrice);
  const breakEvenPrice = React.useMemo(
    () => findProfitBreakeven(minPrice, maxPrice, profitAt, dealPrice),
    [dealPrice, maxPrice, minPrice, profitAt],
  );
  const [selectedPrice, setSelectedPrice] = React.useState(Math.round(breakEvenPrice));

  React.useEffect(() => {
    setSelectedPrice(Math.round(breakEvenPrice));
  }, [breakEvenPrice]);

  React.useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return undefined;

    const updateChartWidth = () => {
      const width = Math.round(container.clientWidth);
      if (width > 0) setChartWidth(width);
    };
    updateChartWidth();

    const observer = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(updateChartWidth);
    observer?.observe(container);
    window.addEventListener('resize', updateChartWidth);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateChartWidth);
    };
  }, []);

  const points = React.useMemo(() => Array.from({ length: pointCount }, (_, index) => {
    const price = minPrice + priceRange * index / (pointCount - 1);
    return { price, profit: profitAt(price) };
  }), [minPrice, priceRange, profitAt]);
  const profits = points
    .map((point) => point.profit)
    .filter((profit): profit is number => profit !== null && Number.isFinite(profit));
  const low = Math.min(0, ...profits);
  const high = Math.max(0, ...profits);
  const padding = Math.max((high - low) * 0.12, 1);
  const minProfit = low - padding;
  const maxProfit = high + padding;
  const x = (price: number) => plot.left
    + (price - minPrice) / (priceRange || 1) * (chartWidth - plot.left - plot.right);
  const y = (profit: number) => plot.top + (maxProfit - profit) / (maxProfit - minProfit) * (chartHeight - plot.top - plot.bottom);
  const pathSegments: string[] = [];
  let currentSegment: string[] = [];
  points.forEach((point) => {
    if (point.profit === null || !Number.isFinite(point.profit)) {
      if (currentSegment.length) pathSegments.push(currentSegment.join(' '));
      currentSegment = [];
      return;
    }
    currentSegment.push(`${currentSegment.length ? 'L' : 'M'} ${x(point.price).toFixed(2)} ${y(point.profit).toFixed(2)}`);
  });
  if (currentSegment.length) pathSegments.push(currentSegment.join(' '));
  const path = pathSegments.join(' ');
  const selectedProfit = profitAt(selectedPrice);
  const yTicks = Array.from({ length: 5 }, (_, index) => minProfit + (maxProfit - minProfit) * index / 4);
  const yAxisLabelPosition = (plot.top + chartHeight - plot.bottom) / 2;
  const yAxisTitleX = 8;
  const compactProfit = (value: number) => {
    const tenThousands = value / 10000;
    const normalized = Math.abs(tenThousands) < 0.05 ? 0 : tenThousands;
    return `${normalized.toLocaleString('zh-CN', { maximumFractionDigits: 1 })}万`;
  };

  return (
    <section className="re-investment-chart" aria-label="成交价与卖方利润关系图">
      <h3>成交价与利润趋势</h3>
      <p className="re-investment-chart-note">拖动成交价滑块，查看对应成交价下的卖方利润。</p>
      <div className="re-investment-chart-scroll" ref={chartContainerRef}>
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          height={chartHeight}
          role="img"
          aria-label="卖方利润随成交价变化的折线图"
        >
          <text
            x={yAxisTitleX}
            y={yAxisLabelPosition}
            textAnchor="middle"
            transform={`rotate(-90 ${yAxisTitleX} ${yAxisLabelPosition})`}
            className="re-investment-chart-axis-title"
          >
            卖方利润（万元）
          </text>
          {yTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={plot.left}
                x2={chartWidth - plot.right}
                y1={y(tick)}
                y2={y(tick)}
                className="re-investment-chart-grid"
              />
              <text
                x={plot.left - 8}
                y={y(tick) + 4}
                textAnchor="end"
                className="re-investment-chart-label"
              >
                {compactProfit(tick)}
              </text>
            </g>
          ))}
          <line
            x1={plot.left}
            x2={chartWidth - plot.right}
            y1={chartHeight - plot.bottom}
            y2={chartHeight - plot.bottom}
            className="re-investment-chart-axis"
          />
          <path d={path} className="re-investment-chart-line" />
          <line
            x1={x(selectedPrice)}
            x2={x(selectedPrice)}
            y1={plot.top}
            y2={chartHeight - plot.bottom}
            className="re-investment-chart-cursor"
          />
          {selectedProfit !== null && (
            <circle
              cx={x(selectedPrice)}
              cy={y(selectedProfit)}
              r="5"
              className="re-investment-chart-point"
            />
          )}
          <text
            x={plot.left}
            y={chartHeight - 10}
            textAnchor="start"
            className="re-investment-chart-label"
          >
            {money(minPrice)}
          </text>
          <text
            x={chartWidth - plot.right}
            y={chartHeight - 10}
            textAnchor="end"
            className="re-investment-chart-label"
          >
            {money(maxPrice)}
          </text>
        </svg>
      </div>
      <label className="re-investment-chart-slider">
        <span>成交价</span>
        <input
          aria-label="图表选中成交价"
          type="range"
          min={sliderMin}
          max={sliderMax}
          step={1}
          value={selectedPrice}
          disabled={disabled}
          onChange={(event) => setSelectedPrice(Number(event.currentTarget.value))}
        />
        <output>{money(selectedPrice)}</output>
      </label>
      <p className="re-investment-chart-selected">
        当前成交价：<strong>{money(selectedPrice)}</strong>；对应卖方利润：
        <strong>{selectedProfit === null ? '该成交价低于贷款本金，无法计算' : money(selectedProfit)}</strong>
      </p>
    </section>
  );
}
