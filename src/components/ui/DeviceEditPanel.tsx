import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useEnergy } from '../../context/EnergyContext';
import type { Device, DeviceIconId } from '../../types/energy';
import { Button } from './Button';
import { DeviceIconPicker } from './DeviceIcon';

interface DeviceEditPanelProps {
  device: Device;
  isOpen: boolean;
  compact?: boolean;
  onClose: () => void;
}

export function DeviceEditPanel({
  device,
  isOpen,
  compact = false,
  onClose,
}: DeviceEditPanelProps) {
  const { rooms, updateDevice, deleteDevice } = useEnergy();
  const [shouldRender, setShouldRender] = useState(isOpen);

  const [name, setName] = useState(device.name);
  const [power, setPower] = useState(String(device.powerKwh));
  const [icon, setIcon] = useState<DeviceIconId>(device.icon);
  const [room, setRoom] = useState<string>(device.room ?? 'Unassigned');
  const [dailyLimit, setDailyLimit] = useState(
    device.dailyLimitKwh !== null ? String(device.dailyLimitKwh) : ''
  );
  const [monthlyEur, setMonthlyEur] = useState(
    device.monthlyLimitEur !== null ? String(device.monthlyLimitEur) : ''
  );
  const [notif, setNotif] = useState(device.notifMessage ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    power?: string;
    dailyLimit?: string;
    monthlyEur?: string;
  }>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const powerRef = useRef<HTMLInputElement>(null);

  const nameId = useId();
  const nameErrId = useId();
  const powerId = useId();
  const powerErrId = useId();
  const roomId = useId();
  const dailyId = useId();
  const dailyErrId = useId();
  const eurId = useId();
  const eurErrId = useId();
  const notifId = useId();

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setName(device.name);
      setPower(String(device.powerKwh));
      setIcon(device.icon);
      setRoom(device.room ?? 'Unassigned');
      setDailyLimit(device.dailyLimitKwh !== null ? String(device.dailyLimitKwh) : '');
      setMonthlyEur(device.monthlyLimitEur !== null ? String(device.monthlyLimitEur) : '');
      setNotif(device.notifMessage ?? '');
      setConfirmDelete(false);
      setErrors({});
    } else if (shouldRender) {
      const t = window.setTimeout(() => setShouldRender(false), 380);
      return () => window.clearTimeout(t);
    }
  }, [isOpen, device]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: {
      name?: string;
      power?: string;
      dailyLimit?: string;
      monthlyEur?: string;
    } = {};

    if (!name.trim()) {
      next.name = 'Device name is required.';
    }
    const parsedPower = Number.parseFloat(power);
    if (Number.isNaN(parsedPower) || parsedPower <= 0) {
      next.power = 'Power must be greater than 0 kWh.';
    }

    let parsedDaily: number | null = null;
    if (dailyLimit.trim()) {
      const val = Number.parseFloat(dailyLimit);
      if (Number.isNaN(val) || val <= 0) {
        next.dailyLimit = 'Enter a positive kWh limit or clear.';
      } else {
        parsedDaily = Number(val.toFixed(1));
      }
    }

    let parsedEur: number | null = null;
    if (monthlyEur.trim()) {
      const val = Number.parseFloat(monthlyEur);
      if (Number.isNaN(val) || val <= 0) {
        next.monthlyEur = 'Enter a positive € limit or clear.';
      } else {
        parsedEur = Number(val.toFixed(2));
      }
    }

    if (next.name || next.power || next.dailyLimit || next.monthlyEur) {
      setErrors(next);
      if (next.name) nameRef.current?.focus();
      else if (next.power) powerRef.current?.focus();
      return;
    }

    updateDevice(device.id, {
      name,
      powerKwh: parsedPower,
      icon,
      room: room === 'Unassigned' ? null : room,
      dailyLimitKwh: parsedDaily,
      monthlyLimitEur: parsedEur,
      notifMessage: notif.trim() ? notif.trim() : null,
    });
    onClose();
  };

  return (
    <div
      className={`chart-drawer-wrap device-editor-wrap ${
        isOpen ? 'chart-drawer-wrap--open device-editor-wrap--open' : ''
      }`}
      aria-hidden={!isOpen}
    >
      <div className="chart-drawer-inner">
        {shouldRender && (
          <form
            className={`chart-detail-card device-editor-card ${
              compact ? 'chart-detail-card--compact' : ''
            }`}
            onSubmit={handleSubmit}
            noValidate
            aria-label={`Edit ${device.name}`}
          >
            <div className="chart-detail-card__header">
              <div>
                <h4 className="chart-detail-card__title">Edit {device.name}</h4>
                <p className="chart-detail-card__sub">
                  Update icon, room, power rating, or individual kWh / € limits
                </p>
              </div>
              <button
                type="button"
                className="chart-detail-card__close"
                tabIndex={isOpen ? 0 : -1}
                onClick={onClose}
                aria-label={`Close editor for ${device.name}`}
                title="Close editor"
              >
                ×
              </button>
            </div>

            <div className="field-row-2">
              <div className="field-group">
                <label htmlFor={nameId} className="field-label">
                  Device Name
                </label>
                <input
                  ref={nameRef}
                  id={nameId}
                  type="text"
                  className="field-input"
                  tabIndex={isOpen ? 0 : -1}
                  value={name}
                  aria-invalid={errors.name ? 'true' : 'false'}
                  aria-describedby={errors.name ? nameErrId : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                />
                {errors.name && (
                  <p id={nameErrId} className="field-error" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="field-group">
                <label htmlFor={powerId} className="field-label">
                  Power (kWh)
                </label>
                <input
                  ref={powerRef}
                  id={powerId}
                  type="number"
                  step="0.1"
                  min="0.1"
                  className="field-input"
                  tabIndex={isOpen ? 0 : -1}
                  value={power}
                  aria-invalid={errors.power ? 'true' : 'false'}
                  aria-describedby={errors.power ? powerErrId : undefined}
                  onChange={(e) => {
                    setPower(e.target.value);
                    if (errors.power) setErrors((prev) => ({ ...prev, power: undefined }));
                  }}
                />
                {errors.power && (
                  <p id={powerErrId} className="field-error" role="alert">
                    {errors.power}
                  </p>
                )}
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">Icon</span>
              <DeviceIconPicker value={icon} onChange={setIcon} compact />
            </div>

            <div className="field-row-3">
              <div className="field-group">
                <label htmlFor={roomId} className="field-label">
                  Room
                </label>
                <select
                  id={roomId}
                  className="field-select"
                  tabIndex={isOpen ? 0 : -1}
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                >
                  <option value="Unassigned">Unassigned</option>
                  {rooms.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor={dailyId} className="field-label">
                  Daily Limit (kWh)
                </label>
                <input
                  id={dailyId}
                  type="number"
                  step="0.5"
                  min="0.1"
                  className="field-input"
                  tabIndex={isOpen ? 0 : -1}
                  placeholder="No limit"
                  value={dailyLimit}
                  aria-invalid={errors.dailyLimit ? 'true' : 'false'}
                  aria-describedby={errors.dailyLimit ? dailyErrId : undefined}
                  onChange={(e) => {
                    setDailyLimit(e.target.value);
                    if (errors.dailyLimit)
                      setErrors((prev) => ({ ...prev, dailyLimit: undefined }));
                  }}
                />
                {errors.dailyLimit && (
                  <p id={dailyErrId} className="field-error" role="alert">
                    {errors.dailyLimit}
                  </p>
                )}
              </div>

              <div className="field-group">
                <label htmlFor={eurId} className="field-label">
                  Monthly Limit (€)
                </label>
                <input
                  id={eurId}
                  type="number"
                  step="0.5"
                  min="0.1"
                  className="field-input"
                  tabIndex={isOpen ? 0 : -1}
                  placeholder="No limit"
                  value={monthlyEur}
                  aria-invalid={errors.monthlyEur ? 'true' : 'false'}
                  aria-describedby={errors.monthlyEur ? eurErrId : undefined}
                  onChange={(e) => {
                    setMonthlyEur(e.target.value);
                    if (errors.monthlyEur)
                      setErrors((prev) => ({ ...prev, monthlyEur: undefined }));
                  }}
                />
                {errors.monthlyEur && (
                  <p id={eurErrId} className="field-error" role="alert">
                    {errors.monthlyEur}
                  </p>
                )}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor={notifId} className="field-label">
                Notification area message (optional)
              </label>
              <input
                id={notifId}
                type="text"
                className="field-input"
                tabIndex={isOpen ? 0 : -1}
                placeholder="Leave blank for none"
                value={notif}
                onChange={(e) => setNotif(e.target.value)}
              />
            </div>

            <div className="device-editor-actions">
              <div className="device-editor-actions__left">
                <Button type="submit" variant="primary" size="compact" tabIndex={isOpen ? 0 : -1}>
                  Save changes
                </Button>
                <Button
                  variant="secondary"
                  size="compact"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={onClose}
                >
                  Cancel
                </Button>
              </div>

              {confirmDelete ? (
                <div className="device-editor-actions__confirm">
                  <Button
                    variant="danger"
                    size="compact"
                    tabIndex={isOpen ? 0 : -1}
                    onClick={() => {
                      deleteDevice(device.id);
                      onClose();
                    }}
                  >
                    Confirm delete
                  </Button>
                  <Button
                    variant="secondary"
                    size="compact"
                    tabIndex={isOpen ? 0 : -1}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Keep
                  </Button>
                </div>
              ) : (
                <Button
                  variant="secondary"
                  size="compact"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete
                </Button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
