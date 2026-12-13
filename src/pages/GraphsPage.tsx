import { useState, type CSSProperties } from 'react';
import { Button } from '../components/ui/Button';
import { ChartDetailPanel } from '../components/ui/ChartDetailPanel';
import { useEnergy } from '../context/EnergyContext';
import { GRAPH_DATA } from '../data/mockData';
import type { GraphPeriod } from '../types/energy';

const PERIODS: { id: GraphPeriod; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
];

export function GraphsPage() {
  const { graphPeriod, setGraphPeriod, tariff, limits, sensorConnection, clearChartGap } =
    useEnergy();
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  const current = GRAPH_DATA[graphPeriod];
  const periodTitle = graphPeriod.charAt(0).toUpperCase() + graphPeriod.slice(1);
  const selectedPoint =
    current.points.find((pt) => pt.label === selectedLabel) ?? null;
  const chartGap = sensorConnection.chartGap;

  const isGapPoint = (label: string) => {
    if (!chartGap) return false;
    if (graphPeriod === 'week') return label === chartGap.dayLabel;
    if (graphPeriod === 'day') return label === '16:00';
    return false;
  };

  const handleChangePeriod = (period: GraphPeriod) => {
    setSelectedLabel(null);
    setGraphPeriod(period);
  };

  const handleToggleBar = (label: string) => {
    setSelectedLabel((prev) => (prev === label ? null : label));
  };

  return (
    <section className="panel graphs-panel" aria-labelledby="analytics-heading">
      <div className="panel__header">
        <div>
          <h2 id="analytics-heading" className="panel__title">
            CONSUMPTION ANALYTICS (kWh)
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-text-secondary)' }}>
            Period: {periodTitle} · Click any bar to inspect detailed statistics
          </p>
        </div>

        <div className="graphs-tabs" role="tablist" aria-label="Analytics period">
          {PERIODS.map((p) => {
            const active = graphPeriod === p.id;
            return (
              <Button
                key={p.id}
                variant={active ? 'primary' : 'secondary'}
                size="compact"
                role="tab"
                aria-selected={active}
                onClick={() => handleChangePeriod(p.id)}
              >
                {p.label}
              </Button>
            );
          })}
        </div>
      </div>

      {chartGap && (graphPeriod === 'week' || graphPeriod === 'day') && (
        <div className="chart-gap-legend" role="status">
          <span className="chart-gap-legend__swatch" aria-hidden="true" />
          <span className="chart-gap-legend__text">
            Marked data gap ({chartGap.fromTime}–{chartGap.toTime}) — sensor was temporarily offline
          </span>
          <button
            type="button"
            className="device-card__notif-dismiss"
            aria-label="Clear chart gap marker"
            title="Clear gap marker"
            onClick={clearChartGap}
          >
            ×
          </button>
        </div>
      )}

      <div
        key={graphPeriod}
        className="bar-chart-grid"
        role="group"
        aria-label={`Energy consumption chart for period ${periodTitle}`}
      >
        {current.points.map((pt, idx) => {
          const pct = Math.min(100, Math.round((pt.value / current.maxScale) * 100));
          const isSelected = selectedLabel === pt.label;
          const isOver =
            graphPeriod === 'week'
              ? pt.value > limits.dailyKwh
              : graphPeriod === 'month'
                ? pt.value > limits.monthlyKwh / 4
                : pt.value > limits.dailyKwh / 6;
          const hasGap = isGapPoint(pt.label);
          return (
            <button
              key={pt.label}
              type="button"
              className={`bar-chart__col chart-bar-btn ${
                isSelected ? 'chart-bar-btn--selected' : ''
              } ${hasGap ? 'chart-bar-btn--has-gap' : ''}`}
              style={{ '--bar-index': idx } as CSSProperties}
              aria-pressed={isSelected}
              aria-label={`${pt.fullLabel}: ${pt.value} kWh${
                hasGap && chartGap ? `, data gap ${chartGap.fromTime} to ${chartGap.toTime}` : ''
              }. Click to ${isSelected ? 'hide' : 'inspect'} statistics.`}
              onClick={() => handleToggleBar(pt.label)}
            >
              <span className="bar-chart__val">{pt.value}</span>
              <div className="bar-chart__track">
                <div
                  className={`bar-chart__fill ${isOver ? 'chart-bar--over-limit' : ''}`}
                  style={{ height: `${pct}%` }}
                >
                  {hasGap && <span className="chart-bar__gap" aria-hidden="true" />}
                </div>
              </div>
              <span className="bar-chart__label">
                {pt.label}
                {hasGap ? ' · gap' : ''}
              </span>
            </button>
          );
        })}
      </div>

      <ChartDetailPanel
        point={selectedPoint}
        period={graphPeriod}
        tariff={tariff}
        dailyLimitKwh={limits.dailyKwh}
        monthlyLimitKwh={limits.monthlyKwh}
        gap={selectedPoint && isGapPoint(selectedPoint.label) ? chartGap : null}
        onClose={() => setSelectedLabel(null)}
      />
    </section>
  );
}
