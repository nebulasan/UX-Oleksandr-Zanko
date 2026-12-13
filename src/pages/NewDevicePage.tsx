import { useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '../components/ui/Button';
import { DeviceIconPicker } from '../components/ui/DeviceIcon';
import { useEnergy } from '../context/EnergyContext';
import type { DeviceIconId } from '../types/energy';

export function NewDevicePage() {
  const { rooms, addDevice, setRoute, openSensorWizard } = useEnergy();

  const [name, setName] = useState('');
  const [power, setPower] = useState('2.0');
  const [showOptional, setShowOptional] = useState(true);
  const [icon, setIcon] = useState<DeviceIconId>('plug');
  const [room, setRoom] = useState(rooms[1] ?? rooms[0] ?? 'Unassigned');
  const [dailyLimitText, setDailyLimitText] = useState('');
  const [monthlyEurText, setMonthlyEurText] = useState('');
  const [notif, setNotif] = useState('');

  const [errors, setErrors] = useState<{
    name?: string;
    power?: string;
    dailyLimit?: string;
    monthlyEur?: string;
  }>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const powerRef = useRef<HTMLInputElement>(null);
  const dailyLimitRef = useRef<HTMLInputElement>(null);
  const monthlyEurRef = useRef<HTMLInputElement>(null);

  const nameId = useId();
  const nameErrId = useId();
  const powerId = useId();
  const powerErrId = useId();
  const roomId = useId();
  const dailyLimitId = useId();
  const dailyLimitErrId = useId();
  const monthlyEurId = useId();
  const monthlyEurErrId = useId();
  const notifId = useId();

  const validateCore = () => {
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
    if (Number.isNaN(parsedPower) || parsedPower <= 0 || parsedPower > 100) {
      next.power = 'Enter a valid power value greater than 0 kWh.';
    }
    return { next, parsedPower };
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const { next, parsedPower } = validateCore();

    let parsedDailyLimit: number | null = null;
    if (dailyLimitText.trim()) {
      const val = Number.parseFloat(dailyLimitText);
      if (Number.isNaN(val) || val <= 0) {
        next.dailyLimit = 'Enter a positive kWh limit or leave blank.';
      } else {
        parsedDailyLimit = Number(val.toFixed(1));
      }
    }

    let parsedMonthlyEur: number | null = null;
    if (monthlyEurText.trim()) {
      const val = Number.parseFloat(monthlyEurText);
      if (Number.isNaN(val) || val <= 0) {
        next.monthlyEur = 'Enter a positive € limit or leave blank.';
      } else {
        parsedMonthlyEur = Number(val.toFixed(2));
      }
    }

    if (next.name || next.power || next.dailyLimit || next.monthlyEur) {
      setErrors(next);
      if (next.name) nameRef.current?.focus();
      else if (next.power) powerRef.current?.focus();
      else if (next.dailyLimit) dailyLimitRef.current?.focus();
      else if (next.monthlyEur) monthlyEurRef.current?.focus();
      return;
    }

    addDevice({
      name,
      powerKwh: parsedPower,
      icon,
      room: room === 'Unassigned' ? null : room,
      dailyLimitKwh: parsedDailyLimit,
      monthlyLimitEur: parsedMonthlyEur,
      notifMessage: notif.trim() ? notif : null,
    });
    setRoute('devices');
  };

  const handleSkipOptionalAndSave = () => {
    const { next, parsedPower } = validateCore();
    if (next.name || next.power) {
      setErrors(next);
      if (next.name) nameRef.current?.focus();
      else if (next.power) powerRef.current?.focus();
      return;
    }

    addDevice({
      name,
      powerKwh: parsedPower,
      icon: 'plug',
      room: null,
      dailyLimitKwh: null,
      monthlyLimitEur: null,
      notifMessage: null,
    });
    setRoute('devices');
  };

  return (
    <div className="form-stack">
      <section className="sensor-entry-card" aria-labelledby="connect-sensor-heading">
        <h2 id="connect-sensor-heading" className="sensor-entry-card__title">
          Connect your sensor
        </h2>
        <p className="sensor-entry-card__desc">
          Follow a few quick steps to connect a powered sensor and start monitoring your home’s
          energy use.
        </p>
        <div className="sensor-entry-card__actions">
          <Button variant="primary" onClick={() => openSensorWizard('welcome')}>
            Connect sensor
          </Button>
        </div>
      </section>

      <section className="panel" aria-labelledby="add-device-heading">
        <div className="panel__header">
          <h2 id="add-device-heading" className="panel__title">
            ADD NEW DEVICE
          </h2>
        </div>

        <form className="form-stack" style={{ gap: 16 }} onSubmit={handleSubmit} noValidate>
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
                placeholder="e.g. Electric Kettle"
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
                placeholder="2.0"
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

          <div className="optional-setup-box">
            <button
              type="button"
              className="optional-setup-toggle"
              aria-expanded={showOptional}
              onClick={() => setShowOptional((prev) => !prev)}
            >
              <span>
                <strong>Device customization</strong>{' '}
                <span className="optional-setup-hint">(optional — can be skipped)</span>
              </span>
              <span
                className={`optional-setup-chevron ${
                  showOptional ? 'optional-setup-chevron--open' : ''
                }`}
                aria-hidden="true"
              >
                ⌄
              </span>
            </button>

            <div
              className={`optional-collapse-wrap ${
                showOptional ? 'optional-collapse-wrap--open' : ''
              }`}
              aria-hidden={!showOptional}
            >
              <div className="optional-collapse-inner">
                <div className="optional-setup-fields">
                  <div className="field-group">
                    <span className="field-label">Device Icon</span>
                    <DeviceIconPicker value={icon} onChange={setIcon} />
                  </div>

                  <div className="field-group">
                    <label htmlFor={roomId} className="field-label">
                      Assign to Room
                    </label>
                    <select
                      id={roomId}
                      className="field-select"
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

                  <div className="field-row-2">
                    <div className="field-group">
                      <label htmlFor={dailyLimitId} className="field-label">
                        Daily Limit (kWh)
                      </label>
                      <input
                        ref={dailyLimitRef}
                        id={dailyLimitId}
                        type="number"
                        step="0.5"
                        min="0.1"
                        className="field-input"
                        placeholder="e.g. 5.0 (optional)"
                        value={dailyLimitText}
                        aria-invalid={errors.dailyLimit ? 'true' : 'false'}
                        aria-describedby={errors.dailyLimit ? dailyLimitErrId : undefined}
                        onChange={(e) => {
                          setDailyLimitText(e.target.value);
                          if (errors.dailyLimit)
                            setErrors((prev) => ({ ...prev, dailyLimit: undefined }));
                        }}
                      />
                      {errors.dailyLimit && (
                        <p id={dailyLimitErrId} className="field-error" role="alert">
                          {errors.dailyLimit}
                        </p>
                      )}
                    </div>

                    <div className="field-group">
                      <label htmlFor={monthlyEurId} className="field-label">
                        Monthly Limit (€)
                      </label>
                      <input
                        ref={monthlyEurRef}
                        id={monthlyEurId}
                        type="number"
                        step="0.5"
                        min="0.1"
                        className="field-input"
                        placeholder="e.g. 15.00 (optional)"
                        value={monthlyEurText}
                        aria-invalid={errors.monthlyEur ? 'true' : 'false'}
                        aria-describedby={errors.monthlyEur ? monthlyEurErrId : undefined}
                        onChange={(e) => {
                          setMonthlyEurText(e.target.value);
                          if (errors.monthlyEur)
                            setErrors((prev) => ({ ...prev, monthlyEur: undefined }));
                        }}
                      />
                      {errors.monthlyEur && (
                        <p id={monthlyEurErrId} className="field-error" role="alert">
                          {errors.monthlyEur}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="field-group">
                    <label htmlFor={notifId} className="field-label">
                      Initial notif area message (optional)
                    </label>
                    <input
                      id={notifId}
                      type="text"
                      className="field-input"
                      placeholder="notif area: Ready"
                      value={notif}
                      onChange={(e) => setNotif(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <Button type="submit" variant="primary">
              Save Device
            </Button>
            <Button variant="secondary" onClick={handleSkipOptionalAndSave}>
              Skip optional &amp; Save
            </Button>
            <Button variant="secondary" onClick={() => setRoute('devices')}>
              Cancel
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
