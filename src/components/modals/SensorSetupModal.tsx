import { useEffect, useId, useState } from 'react';
import { useEnergy } from '../../context/EnergyContext';
import type { DeviceIconId, SensorSetupStep } from '../../types/energy';
import { Button } from '../ui/Button';
import { DeviceIconPicker } from '../ui/DeviceIcon';
import { Modal } from '../ui/Modal';

const STEPS: { key: number; label: string }[] = [
  { key: 1, label: '1 · Welcome' },
  { key: 2, label: '2 · Power on' },
  { key: 3, label: '3 · Search' },
  { key: 4, label: '4 · Connected' },
];

function getStepIndex(step: SensorSetupStep): number {
  switch (step) {
    case 'welcome':
      return 1;
    case 'power-on':
      return 2;
    case 'searching':
      return 3;
    case 'connected':
      return 4;
    case 'not-connected':
      return 2;
  }
}

export function SensorSetupModal() {
  const {
    sensorWizard,
    isUninitialized,
    rooms,
    devices,
    setSensorWizardStep,
    minimizeSensorWizard,
    closeSensorWizard,
    completeSensorConnection,
    updateDevice,
    setRoute,
  } = useEnergy();

  const { isOpen, step, lastConnectedDeviceId } = sensorWizard;

  const [showCustomize, setShowCustomize] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customIcon, setCustomIcon] = useState<DeviceIconId>('plug');
  const [customRoom, setCustomRoom] = useState<string>('Unassigned');
  const [customDailyKwh, setCustomDailyKwh] = useState('');
  const [customMonthlyEur, setCustomMonthlyEur] = useState('');

  const customNameId = useId();
  const customRoomId = useId();
  const customKwhId = useId();
  const customEurId = useId();

  // Reset customization fields whenever a new sensor connects
  useEffect(() => {
    if (step === 'connected' && lastConnectedDeviceId) {
      const dev = devices.find((d) => d.id === lastConnectedDeviceId);
      setCustomName(dev?.name ?? '');
      setCustomIcon(dev?.icon ?? 'plug');
      setCustomRoom(dev?.room ?? 'Unassigned');
      setCustomDailyKwh('');
      setCustomMonthlyEur('');
      setShowCustomize(false);
    }
  }, [step, lastConnectedDeviceId]);

  // Auto-complete simulated pairing after 2.6 seconds while on the Searching step
  useEffect(() => {
    if (!isOpen || step !== 'searching') return;
    const timer = window.setTimeout(() => {
      completeSensorConnection();
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [isOpen, step, completeSensorConnection]);

  const activeIndex = getStepIndex(step);
  const isError = step === 'not-connected';

  const applyCustomSettingsIfNeeded = () => {
    if (!lastConnectedDeviceId || !showCustomize) return;
    const parsedKwh = Number.parseFloat(customDailyKwh);
    const parsedEur = Number.parseFloat(customMonthlyEur);
    updateDevice(lastConnectedDeviceId, {
      name: customName.trim() || undefined,
      icon: customIcon,
      room: customRoom === 'Unassigned' ? null : customRoom,
      dailyLimitKwh: !Number.isNaN(parsedKwh) && parsedKwh > 0 ? Number(parsedKwh.toFixed(1)) : null,
      monthlyLimitEur:
        !Number.isNaN(parsedEur) && parsedEur > 0 ? Number(parsedEur.toFixed(2)) : null,
    });
  };

  const handleGoToDashboard = () => {
    applyCustomSettingsIfNeeded();
    closeSensorWizard();
    setRoute('dashboard');
  };

  const handleSkipToDashboard = () => {
    closeSensorWizard();
    setRoute('dashboard');
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Sensor setup"
      compactTitle
      width={600}
      lightDismiss={false}
      onMinimize={minimizeSensorWizard}
      onClose={closeSensorWizard}
    >
      <div className="wizard-progress" aria-label="Setup progress">
        {STEPS.map((s) => {
          const filled = s.key <= activeIndex;
          return (
            <div key={s.key} className="wizard-step">
              <p className="wizard-step__label">{s.label}</p>
              <div className="wizard-step__track">
                <div
                  className={`wizard-step__fill ${
                    filled ? 'wizard-step__fill--active' : ''
                  } ${isError && s.key === 2 ? 'wizard-step__fill--error' : ''}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {step === 'welcome' && (
        <div key="welcome" className="wizard-stage">
          <div className="wizard-body">
            <h2 className="wizard-body__heading">
              {isUninitialized ? 'Finish initialization?' : 'Welcome to SmartEnergy'}
            </h2>
            <p className="wizard-body__desc">
              {isUninitialized
                ? 'Your dashboard currently shows 0.00 kW because no sensor is initialized yet. Would you like to connect your SmartEnergy sensor now?'
                : 'Thank you for choosing our product. Let’s connect your sensor and start monitoring your home’s energy use.'}
            </p>
            <div className="wizard-guidance">
              <p className="wizard-guidance__title">Before you begin</p>
              <p className="wizard-guidance__text">
                Have your sensor ready. We’ll guide you through powering it on, finding it and
                completing the connection.
              </p>
            </div>
          </div>
          <div className="wizard-footer">
            <div className="wizard-footer__actions">
              <Button variant="secondary" onClick={closeSensorWizard}>
                {isUninitialized ? 'Later' : 'Cancel setup'}
              </Button>
              <Button
                variant="primary"
                autoFocus
                onClick={() => setSensorWizardStep('power-on')}
              >
                {isUninitialized ? 'Yes, get started' : 'Get started'}
              </Button>
            </div>
            <p className="wizard-footer__note">
              You can minimize this window and resume the same step.
            </p>
          </div>
        </div>
      )}

      {step === 'power-on' && (
        <div key="power-on" className="wizard-stage">
          <div className="wizard-body">
            <h2 className="wizard-body__heading">Plug in your sensor</h2>
            <p className="wizard-body__desc">
              Connect the sensor to a power outlet.
              <br />
              Make sure the indicator starts blinking red.
            </p>
            <div className="wizard-guidance">
              <p className="wizard-guidance__title">Look for the blinking red light</p>
              <p className="wizard-guidance__text">
                Only continue when you see a blinking red indicator. Keep the sensor plugged in
                throughout setup.
              </p>
            </div>
          </div>
          <div className="wizard-footer">
            <div className="wizard-footer__actions">
              <Button
                variant="secondary"
                onClick={() => setSensorWizardStep('not-connected')}
              >
                The light isn’t blinking
              </Button>
              <Button
                variant="primary"
                autoFocus
                onClick={() => setSensorWizardStep('searching')}
              >
                Start search
              </Button>
            </div>
            <p className="wizard-footer__note">
              The red light means your sensor is ready for setup.
            </p>
          </div>
        </div>
      )}

      {step === 'searching' && (
        <div key="searching" className="wizard-stage">
          <div className="wizard-body" aria-live="polite">
            <div className="wizard-radar" aria-hidden="true">
              <span className="wizard-radar__ring" />
              <span className="wizard-radar__ring wizard-radar__ring--delay" />
              <span className="wizard-radar__core" />
            </div>
            <h2 className="wizard-body__heading">Searching for your sensor</h2>
            <p className="wizard-body__desc">
              Keep your sensor plugged in while we look for it.
              <br />
              This may take a moment.
            </p>
            <div className="wizard-guidance">
              <p className="wizard-guidance__title">Search in progress</p>
              <p className="wizard-guidance__text">
                We’re looking for a sensor in pairing mode. A confirmation will appear here when the
                connection is ready.
              </p>
            </div>
          </div>
          <div className="wizard-footer">
            <div className="wizard-footer__actions">
              <Button
                variant="secondary"
                onClick={() => setSensorWizardStep('not-connected')}
              >
                Troubleshoot
              </Button>
              <Button variant="primary" onClick={minimizeSensorWizard}>
                Minimize search
              </Button>
            </div>
            <p className="wizard-footer__note">
              Searching pauses while this window is minimized.
            </p>
          </div>
        </div>
      )}

      {step === 'connected' && (
        <div key="connected" className="wizard-stage">
          <div className="wizard-body wizard-body--connected" aria-live="polite">
            <svg
              className="wizard-check"
              viewBox="0 0 48 48"
              width="44"
              height="44"
              aria-hidden="true"
            >
              <circle
                className="wizard-check__circle"
                cx="24"
                cy="24"
                r="20"
                fill="none"
                strokeWidth="2.2"
              />
              <path
                className="wizard-check__mark"
                d="M15 24.5l6.2 6.2L33.5 18"
                fill="none"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <h2 className="wizard-body__heading">Your sensor is connected</h2>
            <p className="wizard-body__desc">
              You’re all set. Configure icon, room and limits now, or skip straight to your
              dashboard.
            </p>

            <div className="optional-setup-box optional-setup-box--wizard">
              <button
                type="button"
                className="optional-setup-toggle"
                aria-expanded={showCustomize}
                onClick={() => setShowCustomize((prev) => !prev)}
              >
                <span>
                  <strong>Customize device</strong>{' '}
                  <span className="optional-setup-hint">(optional — icon, room, limits)</span>
                </span>
                <span
                  className={`optional-setup-chevron ${
                    showCustomize ? 'optional-setup-chevron--open' : ''
                  }`}
                  aria-hidden="true"
                >
                  ⌄
                </span>
              </button>

              <div
                className={`optional-collapse-wrap ${
                  showCustomize ? 'optional-collapse-wrap--open' : ''
                }`}
                aria-hidden={!showCustomize}
              >
                <div className="optional-collapse-inner">
                  <div className="optional-setup-fields">
                    <div className="field-row-2">
                      <div className="field-group">
                        <label htmlFor={customNameId} className="field-label">
                          Device Name
                        </label>
                        <input
                          id={customNameId}
                          type="text"
                          className="field-input"
                          value={customName}
                          onChange={(e) => setCustomName(e.target.value)}
                          placeholder="e.g. Hallway Heater"
                        />
                      </div>

                      <div className="field-group">
                        <label htmlFor={customRoomId} className="field-label">
                          Room
                        </label>
                        <select
                          id={customRoomId}
                          className="field-select"
                          value={customRoom}
                          onChange={(e) => setCustomRoom(e.target.value)}
                        >
                          <option value="Unassigned">Unassigned</option>
                          {rooms.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="field-group">
                      <span className="field-label">Icon</span>
                      <DeviceIconPicker
                        value={customIcon}
                        onChange={setCustomIcon}
                        compact
                      />
                    </div>

                    <div className="field-row-2">
                      <div className="field-group">
                        <label htmlFor={customKwhId} className="field-label">
                          Daily Limit (kWh)
                        </label>
                        <input
                          id={customKwhId}
                          type="number"
                          step="0.5"
                          min="0.1"
                          className="field-input"
                          placeholder="Optional"
                          value={customDailyKwh}
                          onChange={(e) => setCustomDailyKwh(e.target.value)}
                        />
                      </div>

                      <div className="field-group">
                        <label htmlFor={customEurId} className="field-label">
                          Monthly Limit (€)
                        </label>
                        <input
                          id={customEurId}
                          type="number"
                          step="0.5"
                          min="0.1"
                          className="field-input"
                          placeholder="Optional"
                          value={customMonthlyEur}
                          onChange={(e) => setCustomMonthlyEur(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="wizard-footer">
            <div className="wizard-footer__actions">
              {showCustomize ? (
                <Button variant="secondary" onClick={handleSkipToDashboard}>
                  Skip customization
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() => setSensorWizardStep('power-on')}
                >
                  Add another sensor
                </Button>
              )}
              <Button variant="primary" autoFocus onClick={handleGoToDashboard}>
                {showCustomize ? 'Save & Go to dashboard' : 'Go to dashboard'}
              </Button>
            </div>
            <p className="wizard-footer__note">
              {showCustomize
                ? 'You can skip or save your custom icon, room and limits.'
                : 'Choose Go to dashboard to finish setup, or expand Customize device above.'}
            </p>
          </div>
        </div>
      )}

      {step === 'not-connected' && (
        <div key="not-connected" className="wizard-stage">
          <div className="wizard-body" role="alert">
            <h2 className="wizard-body__heading">Sensor not connected</h2>
            <p className="wizard-body__desc">
              We couldn’t detect your sensor. It may be powered off or not ready to connect.
            </p>
            <div className="wizard-guidance wizard-guidance--error">
              <p className="wizard-guidance__title">Before you try again</p>
              <p className="wizard-guidance__text">
                Check that the outlet has power. Unplug the sensor, plug it back in and wait for the
                red light to blink.
              </p>
            </div>
          </div>
          <div className="wizard-footer">
            <div className="wizard-footer__actions">
              <Button
                variant="secondary"
                onClick={() => setSensorWizardStep('power-on')}
              >
                Back to instructions
              </Button>
              <Button
                variant="primary"
                autoFocus
                onClick={() => setSensorWizardStep('searching')}
              >
                Try again
              </Button>
            </div>
            <p className="wizard-footer__note">
              Need a moment? Minimize this window and continue later.
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}
