import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import radioOutline from '../assets/radio-outline.svg';
import radioSelected from '../assets/radio-selected.svg';
import { Button } from '../components/ui/Button';
import { DeviceEditPanel } from '../components/ui/DeviceEditPanel';
import { DeviceIcon } from '../components/ui/DeviceIcon';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useEnergy } from '../context/EnergyContext';
import type { Device, DeviceSortMode } from '../types/energy';

const SORT_LABELS: Record<DeviceSortMode, string> = {
  default: 'default',
  room: 'room',
  cons_asc: 'consumption ↑',
  cons_desc: 'consumption ↓',
};

const SORT_OPTIONS: { mode: DeviceSortMode; label: string }[] = [
  { mode: 'room', label: 'By room' },
  { mode: 'cons_asc', label: 'By cons ↑' },
  { mode: 'cons_desc', label: 'By cons ↓' },
];

export function DevicesPage() {
  const {
    devices,
    rooms,
    tariff,
    notifications,
    resolveNotification,
    sortMode,
    setSortMode,
    toggleDevice,
    dismissDeviceNotif,
    setRoute,
  } = useEnergy();

  const activeSpikeAlert = notifications.find((n) => n.id === 'notif-pp03-spike');

  const [sortOpen, setSortOpen] = useState(false);
  const [editingDeviceId, setEditingDeviceId] = useState<string | null>(null);
  const [dismissingNotifs, setDismissingNotifs] = useState<Record<string, boolean>>({});
  const popoverWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    const handlePointer = (e: MouseEvent) => {
      if (
        popoverWrapperRef.current &&
        !popoverWrapperRef.current.contains(e.target as Node)
      ) {
        setSortOpen(false);
      }
    };

    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handlePointer);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handlePointer);
    };
  }, [sortOpen]);

  const handleDismissNotif = (id: string) => {
    setDismissingNotifs((prev) => ({ ...prev, [id]: true }));
    window.setTimeout(() => {
      dismissDeviceNotif(id);
      setDismissingNotifs((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }, 320);
  };

  const sortedFlatDevices = useMemo(() => {
    const copy = [...devices];
    if (sortMode === 'cons_asc') {
      copy.sort((a, b) => a.powerKwh - b.powerKwh);
    } else if (sortMode === 'cons_desc') {
      copy.sort((a, b) => b.powerKwh - a.powerKwh);
    }
    return copy;
  }, [devices, sortMode]);

  const groupedByRoom = useMemo(() => {
    const groups: { roomTitle: string; items: Device[] }[] = [];
    for (const room of rooms) {
      const items = devices.filter((d) => d.room === room);
      if (items.length > 0) {
        groups.push({ roomTitle: room, items });
      }
    }
    const unassigned = devices.filter((d) => !d.room || !rooms.includes(d.room));
    if (unassigned.length > 0) {
      groups.push({ roomTitle: 'Unassigned', items: unassigned });
    }
    return groups;
  }, [devices, rooms]);

  const renderDeviceCard = (device: Device, index: number) => {
    const isDismissing = Boolean(dismissingNotifs[device.id]);
    const hasNotif = Boolean(device.notifMessage);
    const projectedMonthlyEur = device.isOn ? device.powerKwh * 30 * tariff : 0;
    const overKwh =
      device.isOn && device.dailyLimitKwh !== null && device.powerKwh > device.dailyLimitKwh;
    const overEur =
      device.isOn &&
      device.monthlyLimitEur !== null &&
      projectedMonthlyEur > device.monthlyLimitEur;
    const hasCustomLimits =
      device.dailyLimitKwh !== null || device.monthlyLimitEur !== null;
    const isEditing = editingDeviceId === device.id;

    return (
      <article
        key={device.id}
        className={`device-card anim-stagger-item ${!device.isOn ? 'device-card--off' : ''} ${
          overKwh || overEur ? 'device-card--limit-warn' : ''
        } ${isEditing ? 'device-card--editing' : ''}`}
        style={{ '--item-index': Math.min(index, 8) } as CSSProperties}
      >
        <div className="device-card__top">
          <div className="device-card__icon-box" aria-hidden="true">
            <DeviceIcon icon={device.icon} size={22} />
          </div>
          <div className="device-card__info">
            <h3 className="device-card__name">{device.name}</h3>
            <span className="device-card__sep" aria-hidden="true">
              |
            </span>
            <span className="device-card__power">{device.powerKwh.toFixed(1)} kWh</span>
            <span className="room-tag">{device.room ?? 'Unassigned'}</span>
            {hasCustomLimits && (
              <span
                className={`room-tag ${
                  overKwh || overEur ? 'room-tag--danger' : 'room-tag--limit'
                }`}
              >
                {overKwh || overEur ? '⚠ ' : 'Lim: '}
                {[
                  device.dailyLimitKwh !== null ? `${device.dailyLimitKwh} kWh/d` : null,
                  device.monthlyLimitEur !== null ? `€${device.monthlyLimitEur}/mo` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            )}
          </div>
          <div className="device-row-controls">
            <Button
              variant={isEditing ? 'selected' : 'secondary'}
              size="compact"
              aria-expanded={isEditing}
              aria-label={`${isEditing ? 'Close editor for' : 'Edit'} ${device.name}`}
              onClick={() => setEditingDeviceId((prev) => (prev === device.id ? null : device.id))}
            >
              {isEditing ? 'Close' : 'Edit'}
            </Button>
            <StatusBadge
              isOn={device.isOn}
              deviceName={device.name}
              size="large"
              onToggle={() => toggleDevice(device.id)}
            />
          </div>
        </div>

        {hasNotif && (
          <div
            className={`notif-collapse-wrap ${
              !isDismissing ? 'notif-collapse-wrap--open' : ''
            }`}
          >
            <div className="notif-collapse-inner">
              <div className="device-card__notif">
                <span>{device.notifMessage}</span>
                <button
                  type="button"
                  className="device-card__notif-dismiss"
                  aria-label={`Dismiss notification for ${device.name}`}
                  onClick={() => handleDismissNotif(device.id)}
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        )}

        <DeviceEditPanel
          device={device}
          isOpen={isEditing}
          onClose={() => setEditingDeviceId(null)}
        />
      </article>
    );
  };

  return (
    <>
      {activeSpikeAlert && (
        <div className="spike-resolve-bar" role="alert">
          <span>
            <strong>⚠ {activeSpikeAlert.message}</strong>
            {activeSpikeAlert.detail
              ? ` · Probable source: ${activeSpikeAlert.detail.probableSource}`
              : ''}
          </span>
          <Button
            variant="primary"
            size="compact"
            onClick={() => resolveNotification(activeSpikeAlert.id)}
          >
            Mark as resolved
          </Button>
        </div>
      )}

      <div className="devices-toolbar">
        <p key={sortMode} className="devices-summary-text anim-value-pop">
          Showing {devices.length} devices • Sort: {SORT_LABELS[sortMode]}
        </p>

        <div className="devices-toolbar__right" ref={popoverWrapperRef}>
          <Button variant="primary" onClick={() => setRoute('new-device')}>
            + Add device
          </Button>
          <Button variant="secondary" onClick={() => setRoute('rooms')}>
            Rooms
          </Button>
          <Button
            variant={sortOpen ? 'selected' : 'secondary'}
            className={`sort-btn-icon ${sortOpen ? 'sort-btn-icon--open' : ''}`}
            aria-label="Sort devices"
            aria-expanded={sortOpen}
            aria-haspopup="menu"
            onClick={() => setSortOpen((prev) => !prev)}
          >
            <span className="sort-btn-icon__line" aria-hidden="true" />
            <span className="sort-btn-icon__line" aria-hidden="true" />
            <span className="sort-btn-icon__line" aria-hidden="true" />
          </Button>

          <div
            className={`sort-popover ${sortOpen ? 'sort-popover--open' : ''}`}
            role="menu"
            aria-label="Sort devices"
            aria-hidden={!sortOpen}
          >
            <p className="sort-popover__title">SORT DEVICES</p>
            <div className="sort-popover__options">
              {SORT_OPTIONS.map((opt) => {
                const isSelected = sortMode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    tabIndex={sortOpen ? 0 : -1}
                    className="sort-popover__option"
                    onClick={() => {
                      setSortMode(opt.mode);
                      setSortOpen(false);
                    }}
                  >
                    <span className="sort-popover__radio" aria-hidden="true">
                      <img src={radioOutline} alt="" width={13} height={13} />
                      {isSelected && (
                        <img
                          src={radioSelected}
                          alt=""
                          width={7}
                          height={7}
                          className="sort-popover__radio-dot"
                        />
                      )}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
            <Button
              variant="secondary"
              size="compact"
              fullWidth
              tabIndex={sortOpen ? 0 : -1}
              className="sort-popover__reset-btn"
              onClick={() => {
                setSortMode('default');
                setSortOpen(false);
              }}
            >
              Reset default
            </Button>
          </div>
        </div>
      </div>

      {devices.length === 0 ? (
        <div className="empty-state-box">
          No devices added yet. Click <strong>+ Add device</strong> to add or pair a sensor.
        </div>
      ) : sortMode === 'room' ? (
        <div key={sortMode} className="device-cards-stack">
          {groupedByRoom.map((group) => (
            <section key={group.roomTitle} className="device-cards-stack">
              <h2 className="room-group-heading">ROOM: {group.roomTitle}</h2>
              {group.items.map((dev, idx) => renderDeviceCard(dev, idx))}
            </section>
          ))}
        </div>
      ) : (
        <div key={sortMode} className="device-cards-stack">
          {sortedFlatDevices.map((dev, idx) => renderDeviceCard(dev, idx))}
        </div>
      )}
    </>
  );
}
