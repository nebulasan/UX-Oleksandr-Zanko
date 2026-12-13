import { useState, type CSSProperties } from 'react';
import { Button } from '../components/ui/Button';
import { ChartDetailPanel } from '../components/ui/ChartDetailPanel';
import { DeviceEditPanel } from '../components/ui/DeviceEditPanel';
import { DeviceIcon } from '../components/ui/DeviceIcon';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useEnergy } from '../context/EnergyContext';
import { GRAPH_DATA } from '../data/mockData';

export function DashboardPage() {
  const {
    username,
    setRoute,
    devices,
    toggleDevice,
    activeLoadKwh,
    todayConsumptionKwh,
    todayEstimatedCost,
    activeDevicesCount,
    dailyLimitPercent,
    isOverDailyLimit,
    limits,
    tariff,
    notifications,
    isUninitialized,
    openSensorWizard,
    resolveNotification,
    openDevicesSortedByConsumption,
    sensorConnection,
    retrySensorConnection,
    clearChartGap,
  } = useEnergy();

  const [selectedDayLabel, setSelectedDayLabel] = useState<string | null>(null);
  const [editingDeviceId, setEditingDeviceId] = useState<string | null>(null);
  const [expandedAlertId, setExpandedAlertId] = useState<string | null>(null);

  const weekData = GRAPH_DATA.week;
  const selectedDayPoint =
    weekData.points.find((pt) => pt.label === selectedDayLabel) ?? null;
  const recentAlerts = notifications.slice(0, 2);
  const overByKwh = Number((todayConsumptionKwh - limits.dailyKwh).toFixed(1));
  const isSensorOffline = sensorConnection.status === 'offline';
  const isSensorReconnecting = sensorConnection.status === 'reconnecting';
  const chartGap = sensorConnection.chartGap;

  const handleToggleDay = (label: string) => {
    setSelectedDayLabel((prev) => (prev === label ? null : label));
  };

  return (
    <>
      <div className="greeting-bar">
        <p className="greeting-bar__text">
          Hello! <strong>{username}</strong>
        </p>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => setRoute('account')}
        >
          Edit
        </Button>
      </div>

      <section className="kpi-grid" aria-label="Energy summary">
        <article
          className={`kpi-card ${
            isSensorOffline || isSensorReconnecting
              ? 'kpi-card--offline'
              : isOverDailyLimit
                ? 'kpi-card--warning'
                : ''
          }`}
        >
          <h2 className="kpi-card__label">TODAY’S CONSUMPTION</h2>
          {isSensorReconnecting ? (
            <div className="kpi-offline-state" role="status" aria-live="polite">
              <div className="kpi-offline-loading">
                <span className="kpi-offline-spinner" aria-hidden="true" />
                <strong>Reconnecting…</strong>
              </div>
              <p className="kpi-card__sub">
                Last reading: {(sensorConnection.lastValueKwh ?? todayConsumptionKwh).toFixed(1)}{' '}
                kWh
              </p>
            </div>
          ) : isSensorOffline ? (
            <div className="kpi-offline-state" role="alert">
              <p className="kpi-offline-title">
                No connection since {sensorConnection.offlineSince}
              </p>
              <p className="kpi-card__sub">
                Last reading: {(sensorConnection.lastValueKwh ?? todayConsumptionKwh).toFixed(1)}{' '}
                kWh
              </p>
              <div className="kpi-offline-actions">
                <Button
                  variant="primary"
                  size="compact"
                  onClick={() => setRoute('troubleshoot')}
                >
                  What to do?
                </Button>
                <Button
                  variant="secondary"
                  size="compact"
                  onClick={() => retrySensorConnection()}
                >
                  Try again
                </Button>
              </div>
            </div>
          ) : isUninitialized ? (
            <>
              <p className="kpi-card__value anim-value-pop">0.00 kW</p>
              <Button
                variant="primary"
                size="compact"
                className="kpi-card__action"
                onClick={() => openSensorWizard('welcome')}
              >
                Finish initialization
              </Button>
            </>
          ) : (
            <>
              <p key={todayConsumptionKwh} className="kpi-card__value anim-value-pop">
                {todayConsumptionKwh.toFixed(1)} kWh
              </p>
              {isOverDailyLimit ? (
                <p className="kpi-card__warning-pill" role="status">
                  ⚠ Exceeds daily limit (+{overByKwh.toFixed(1)} kWh)
                </p>
              ) : (
                <p className="kpi-card__sub">
                  Active load: {activeLoadKwh.toFixed(1)} kWh · +8% vs usual
                </p>
              )}
            </>
          )}
        </article>

        <article className="kpi-card">
          <h2 className="kpi-card__label">ESTIMATED COST (TODAY)</h2>
          <p key={todayEstimatedCost} className="kpi-card__value anim-value-pop">
            € {todayEstimatedCost.toFixed(2)}
          </p>
          <p className="kpi-card__sub">Tariff: €{tariff.toFixed(2)} / kWh</p>
        </article>

        <article className="kpi-card">
          <h2 className="kpi-card__label">ACTIVE DEVICES</h2>
          <p key={`${activeDevicesCount}-${devices.length}`} className="kpi-card__value anim-value-pop">
            {activeDevicesCount} / {devices.length}
          </p>
          <Button
            variant="secondary"
            size="compact"
            className="kpi-card__action"
            onClick={() => setRoute('devices')}
          >
            Manage devices →
          </Button>
        </article>

        <article className={`kpi-card ${isOverDailyLimit ? 'kpi-card--warning' : ''}`}>
          <h2 className="kpi-card__label">
            {limits.isSet ? `DAILY LIMIT (${limits.dailyKwh.toFixed(1)} KWH)` : 'DAILY LIMIT'}
          </h2>
          {limits.isSet ? (
            <>
              <p key={dailyLimitPercent} className="kpi-card__value anim-value-pop">
                {dailyLimitPercent}%
              </p>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="Daily consumption limit progress"
                aria-valuenow={dailyLimitPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`progress-track__fill ${
                    isOverDailyLimit ? 'progress-track__fill--danger' : ''
                  }`}
                  style={{ width: `${Math.min(dailyLimitPercent, 100)}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <p className="kpi-card__value">Not set</p>
              <Button
                variant="secondary"
                size="compact"
                className="kpi-card__action"
                onClick={() => setRoute('limits')}
              >
                Set limit
              </Button>
            </>
          )}
        </article>
      </section>

      <div className="dashboard-grid">
        <section className="panel panel--dashboard" aria-labelledby="devices-overview-heading">
          <div className="panel__header">
            <h2 id="devices-overview-heading" className="panel__title panel__title--sm">
              DEVICES OVERVIEW
            </h2>
            <Button variant="secondary" size="compact" onClick={() => setRoute('new-device')}>
              + New device
            </Button>
          </div>

          <div className="overview-device-list">
            {devices.map((device) => {
              const projectedEur = device.isOn ? device.powerKwh * 30 * tariff : 0;
              const overDeviceLimit =
                device.isOn &&
                ((device.dailyLimitKwh !== null && device.powerKwh > device.dailyLimitKwh) ||
                  (device.monthlyLimitEur !== null && projectedEur > device.monthlyLimitEur));
              const isEditing = editingDeviceId === device.id;
              return (
                <div
                  key={device.id}
                  className={`overview-device-row overview-device-row--stack ${
                    overDeviceLimit ? 'overview-device-row--warn' : ''
                  } ${isEditing ? 'device-card--editing' : ''}`}
                >
                  <div className="overview-device-row__main">
                    <div className="device-initials" aria-hidden="true">
                      <DeviceIcon icon={device.icon} size={17} />
                    </div>
                    <div className="overview-device-row__meta">
                      <p className="overview-device-row__name">{device.name}</p>
                      <p className="overview-device-row__sub">
                        {device.room ?? 'Unassigned'} • {device.powerKwh.toFixed(1)} kWh
                        {device.dailyLimitKwh !== null ? ` • Lim ${device.dailyLimitKwh} kWh` : ''}
                        {device.monthlyLimitEur !== null ? ` • €${device.monthlyLimitEur}/mo` : ''}
                        {overDeviceLimit ? ' ⚠' : ''}
                      </p>
                    </div>
                    <div className="device-row-controls">
                      <Button
                        variant={isEditing ? 'selected' : 'secondary'}
                        size="compact"
                        aria-expanded={isEditing}
                        aria-label={`${isEditing ? 'Close editor for' : 'Edit'} ${device.name}`}
                        onClick={() =>
                          setEditingDeviceId((prev) => (prev === device.id ? null : device.id))
                        }
                      >
                        {isEditing ? 'Close' : 'Edit'}
                      </Button>
                      <StatusBadge
                        isOn={device.isOn}
                        deviceName={device.name}
                        onToggle={() => toggleDevice(device.id)}
                      />
                    </div>
                  </div>

                  <DeviceEditPanel
                    device={device}
                    isOpen={isEditing}
                    compact
                    onClose={() => setEditingDeviceId(null)}
                  />
                </div>
              );
            })}
          </div>

          <div className="panel__footer-actions">
            <Button variant="secondary" size="compact" onClick={() => setRoute('devices')}>
              Open Full Devices List →
            </Button>
          </div>
        </section>

        <div className="dashboard-right-col">
          <section className="panel panel--dashboard" aria-labelledby="weekly-trend-heading">
            <div className="panel__header">
              <h2 id="weekly-trend-heading" className="panel__title panel__title--sm">
                WEEKLY TREND (KWH)
              </h2>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => setRoute('graphs')}
              >
                Details
              </Button>
            </div>

            {chartGap && (
              <div className="chart-gap-legend" role="status">
                <span className="chart-gap-legend__swatch" aria-hidden="true" />
                <span className="chart-gap-legend__text">
                  Data gap ({chartGap.fromTime}–{chartGap.toTime}) on {chartGap.dayLabel}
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

            <div className="mini-chart" role="group" aria-label="Weekly energy consumption bars">
              {weekData.points.map((pt, idx) => {
                const pct = Math.min(100, Math.round((pt.value / weekData.maxScale) * 100));
                const isSelected = selectedDayLabel === pt.label;
                const isOver = pt.value > limits.dailyKwh;
                const hasGap = chartGap?.dayLabel === pt.label;
                return (
                  <button
                    key={pt.label}
                    type="button"
                    className={`mini-chart__col chart-bar-btn ${
                      isSelected ? 'chart-bar-btn--selected' : ''
                    } ${hasGap ? 'chart-bar-btn--has-gap' : ''}`}
                    style={{ '--bar-index': idx } as CSSProperties}
                    aria-pressed={isSelected}
                    aria-label={`${pt.fullLabel}: ${pt.value.toFixed(1)} kWh${
                      isOver ? ', exceeds daily limit' : ''
                    }${
                      hasGap && chartGap
                        ? `, data gap ${chartGap.fromTime} to ${chartGap.toTime}`
                        : ''
                    }. Click to ${isSelected ? 'hide' : 'view'} daily statistics.`}
                    title={`${pt.fullLabel}: ${pt.value.toFixed(1)} kWh${
                      hasGap && chartGap ? ` (gap ${chartGap.fromTime}–${chartGap.toTime})` : ''
                    }`}
                    onClick={() => handleToggleDay(pt.label)}
                  >
                    <div className="mini-chart__track">
                      <div
                        className={`mini-chart__bar ${
                          isOver ? 'chart-bar--over-limit' : ''
                        }`}
                        style={{ height: `${pct}%` }}
                      >
                        {hasGap && <span className="chart-bar__gap" aria-hidden="true" />}
                      </div>
                    </div>
                    <span className="mini-chart__label">
                      {pt.shortLabel}
                      {hasGap ? '*' : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            <ChartDetailPanel
              point={selectedDayPoint}
              period="week"
              tariff={tariff}
              dailyLimitKwh={limits.dailyKwh}
              monthlyLimitKwh={limits.monthlyKwh}
              compact
              gap={selectedDayPoint && chartGap?.dayLabel === selectedDayPoint.label ? chartGap : null}
              onClose={() => setSelectedDayLabel(null)}
            />
          </section>

          <section className="panel panel--dashboard" aria-labelledby="recent-alerts-heading">
            <div className="panel__header">
              <h2 id="recent-alerts-heading" className="panel__title panel__title--sm">
                RECENT ALERTS
              </h2>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => setRoute('notifications')}
              >
                All ({notifications.length})
              </Button>
            </div>

            <div className="alerts-list">
              {recentAlerts.map((alert) => {
                const hasDetail = Boolean(alert.detail);
                const isExpanded = expandedAlertId === alert.id;
                if (!hasDetail) {
                  return (
                    <div key={alert.id} className="alert-row">
                      <span>{alert.message}</span>
                      <span className="alert-row__time">{alert.timestamp}</span>
                    </div>
                  );
                }
                return (
                  <div key={alert.id} className="alert-card-stack">
                    <button
                      type="button"
                      className={`alert-row alert-row--interactive ${
                        isExpanded ? 'alert-row--expanded' : ''
                      }`}
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedAlertId((prev) => (prev === alert.id ? null : alert.id))
                      }
                    >
                      <span>
                        <strong>⚠ {alert.message}</strong>
                      </span>
                      <span className="alert-row__time">{alert.timestamp}</span>
                    </button>
                    <div
                      className={`chart-drawer-wrap alert-detail-wrap ${
                        isExpanded ? 'chart-drawer-wrap--open alert-detail-wrap--open' : ''
                      }`}
                      aria-hidden={!isExpanded}
                    >
                      <div className="chart-drawer-inner">
                        {alert.detail && (
                          <div className="alert-detail-panel">
                            <div className="alert-detail-grid">
                              <span>
                                <strong>Load:</strong> {alert.detail.peakKwh.toFixed(1)} kWh
                              </span>
                              <span>
                                <strong>Time:</strong> {alert.detail.eventTime}
                              </span>
                              <span>
                                <strong>Probable source:</strong> {alert.detail.probableSource}
                              </span>
                            </div>
                            <div className="alert-detail-actions">
                              <Button
                                variant="primary"
                                size="compact"
                                tabIndex={isExpanded ? 0 : -1}
                                onClick={openDevicesSortedByConsumption}
                              >
                                View devices
                              </Button>
                              <Button
                                variant="secondary"
                                size="compact"
                                tabIndex={isExpanded ? 0 : -1}
                                onClick={() => {
                                  resolveNotification(alert.id);
                                  setExpandedAlertId(null);
                                }}
                              >
                                Mark as resolved
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
