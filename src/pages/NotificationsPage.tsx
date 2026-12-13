import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { useEnergy } from '../context/EnergyContext';

export function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    markAllNotificationsRead,
    toggleNotificationRead,
    resolveNotification,
    openDevicesSortedByConsumption,
  } = useEnergy();

  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <section className="panel notifications-panel" aria-labelledby="notifications-heading">
      <div className="panel__header">
        <h2 id="notifications-heading" className="panel__title">
          NOTIFICATIONS
        </h2>
        <Button
          variant="secondary"
          size="compact"
          disabled={unreadCount === 0}
          onClick={markAllNotificationsRead}
        >
          Mark all read
        </Button>
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state-box">You have no notifications.</div>
      ) : (
        <div className="notif-list">
          {notifications.map((item) => {
            const hasDetail = Boolean(item.detail);
            const isExpanded = expandedId === item.id;
            return (
              <div key={item.id} className="alert-card-stack">
                <button
                  type="button"
                  className={`notif-item ${item.read ? 'notif-item--read' : 'notif-item--unread'} ${
                    hasDetail ? 'notif-item--warning' : ''
                  }`}
                  aria-expanded={hasDetail ? isExpanded : undefined}
                  onClick={() => {
                    if (hasDetail) {
                      setExpandedId((prev) => (prev === item.id ? null : item.id));
                    } else {
                      toggleNotificationRead(item.id);
                    }
                  }}
                  aria-label={`${item.read ? 'Read' : 'Unread'}: ${item.message}, ${item.timestamp}. ${
                    hasDetail ? 'Click to view event details.' : 'Click to toggle read state.'
                  }`}
                >
                  <span>
                    {!item.read && <span aria-hidden="true">● </span>}
                    {hasDetail && <span aria-hidden="true">⚠ </span>}
                    {item.message}
                  </span>
                  <span className="alert-row__time">{item.timestamp}</span>
                </button>

                {hasDetail && item.detail && (
                  <div
                    className={`chart-drawer-wrap alert-detail-wrap ${
                      isExpanded ? 'chart-drawer-wrap--open alert-detail-wrap--open' : ''
                    }`}
                    aria-hidden={!isExpanded}
                  >
                    <div className="chart-drawer-inner">
                      <div className="alert-detail-panel">
                        <div className="alert-detail-grid">
                          <span>
                            <strong>Power load:</strong> {item.detail.peakKwh.toFixed(1)} kWh
                          </span>
                          <span>
                            <strong>Time:</strong> {item.detail.eventTime}
                          </span>
                          <span>
                            <strong>Probable source:</strong> {item.detail.probableSource}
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
                              resolveNotification(item.id);
                              setExpandedId(null);
                            }}
                          >
                            Mark as resolved
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
