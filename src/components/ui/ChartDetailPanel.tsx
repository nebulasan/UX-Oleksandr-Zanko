import { useEffect, useState, type CSSProperties } from 'react';
import type { ChartGapInfo, ChartPoint, GraphPeriod } from '../../types/energy';

interface ChartDetailPanelProps {
  point: ChartPoint | null;
  period: GraphPeriod;
  tariff: number;
  dailyLimitKwh: number;
  monthlyLimitKwh: number;
  compact?: boolean;
  gap?: ChartGapInfo | null;
  onClose: () => void;
}

export function ChartDetailPanel({
  point,
  period,
  tariff,
  dailyLimitKwh,
  monthlyLimitKwh,
  compact = false,
  gap = null,
  onClose,
}: ChartDetailPanelProps) {
  const isOpen = point !== null;
  // Keep last selected point rendered while collapsing so 1fr -> 0fr glides smoothly
  const [renderedPoint, setRenderedPoint] = useState<ChartPoint | null>(point);

  useEffect(() => {
    if (point) {
      setRenderedPoint(point);
    } else if (renderedPoint) {
      const timer = window.setTimeout(() => {
        setRenderedPoint(null);
      }, 380);
      return () => window.clearTimeout(timer);
    }
  }, [point, renderedPoint]);

  const activePoint = point ?? renderedPoint;

  const limitRef =
    period === 'week'
      ? dailyLimitKwh
      : period === 'month'
        ? monthlyLimitKwh / 4
        : dailyLimitKwh / 6;

  const limitPct =
    activePoint && limitRef > 0 ? Math.round((activePoint.value / limitRef) * 100) : 0;
  const isOver = activePoint ? activePoint.value > limitRef : false;
  const estCost = activePoint ? activePoint.value * tariff : 0;

  return (
    <div
      className={`chart-drawer-wrap ${isOpen ? 'chart-drawer-wrap--open' : ''}`}
      aria-hidden={!isOpen}
    >
      <div className="chart-drawer-inner">
        {activePoint && (
          <div
            key={activePoint.label}
            className={`chart-detail-card ${compact ? 'chart-detail-card--compact' : ''}`}
            role="region"
            aria-label={`Consumption statistics for ${activePoint.fullLabel}`}
          >
            <div className="chart-detail-card__header">
              <div>
                <h3 className="chart-detail-card__title">{activePoint.fullLabel}</h3>
                <p className="chart-detail-card__sub">
                  Peak window: {activePoint.peakWindow} · Top load: {activePoint.topDevice}
                </p>
              </div>
              <button
                type="button"
                className="chart-detail-card__close"
                tabIndex={isOpen ? 0 : -1}
                onClick={onClose}
                aria-label={`Close ${activePoint.fullLabel} statistics`}
                title="Close details"
              >
                ×
              </button>
            </div>

            {gap && (
              <div className="chart-gap-notice" role="status">
                <strong>Data gap ({gap.fromTime}–{gap.toTime}):</strong> Sensor was offline during
                this interval before connection was restored.
              </div>
            )}

            <div className="chart-detail-stats">
              <div className="chart-detail-stat">
                <span className="chart-detail-stat__label">Consumption</span>
                <strong className="chart-detail-stat__value">
                  {activePoint.value.toFixed(1)} kWh
                </strong>
              </div>
              <div className="chart-detail-stat">
                <span className="chart-detail-stat__label">Est. Cost</span>
                <strong className="chart-detail-stat__value">€ {estCost.toFixed(2)}</strong>
              </div>
              <div
                className={`chart-detail-stat ${
                  isOver ? 'chart-detail-stat--danger' : ''
                }`}
              >
                <span className="chart-detail-stat__label">
                  {period === 'week'
                    ? 'vs Daily Limit'
                    : period === 'month'
                      ? 'vs Weekly Avg'
                      : 'vs 4h Share'}
                </span>
                <strong className="chart-detail-stat__value">
                  {limitPct}%{isOver ? ' ⚠' : ''}
                </strong>
              </div>
            </div>

            <div className="chart-breakdown">
              <p className="chart-breakdown__title">DEVICE BREAKDOWN</p>
              <div className="chart-breakdown__rows">
                {activePoint.breakdown.map((item, idx) => {
                  const share =
                    activePoint.value > 0 ? Math.round((item.kwh / activePoint.value) * 100) : 0;
                  return (
                    <div
                      key={item.name}
                      className="chart-breakdown__row"
                      style={{ '--row-index': idx } as CSSProperties}
                    >
                      <span className="chart-breakdown__name">{item.name}</span>
                      <div className="chart-breakdown__bar-track" aria-hidden="true">
                        <div
                          className="chart-breakdown__bar-fill"
                          style={{ width: `${share}%` }}
                        />
                      </div>
                      <span className="chart-breakdown__val">
                        {item.kwh.toFixed(1)} kWh ({share}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
