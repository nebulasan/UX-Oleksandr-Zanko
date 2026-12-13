import { useState } from 'react';
import { PlugZap, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useEnergy } from '../context/EnergyContext';

const RECOVERY_STEPS = [
  {
    id: 'power',
    number: 1,
    title: 'Check power supply',
    description:
      'Make sure the SmartEnergy sensor is firmly plugged into a live outlet and the power LED is turned on.',
    icon: PlugZap,
  },
  {
    id: 'wifi',
    number: 2,
    title: 'Verify Wi-Fi connection',
    description:
      'Confirm that your home Wi-Fi router is online, within range, and broadcasting on the 2.4 GHz band.',
    icon: Wifi,
  },
  {
    id: 'restart',
    number: 3,
    title: 'Restart the sensor',
    description:
      'Unplug the sensor for 10 seconds, plug it back in, and wait until the indicator light stabilizes.',
    icon: RefreshCw,
  },
] as const;

export function TroubleshootPage() {
  const { sensorConnection, retrySensorConnection, setRoute } = useEnergy();
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const isReconnecting = sensorConnection.status === 'reconnecting';
  const completedCount = RECOVERY_STEPS.filter((s) => checkedSteps[s.id]).length;

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="panel troubleshoot-panel" aria-labelledby="troubleshoot-heading">
      <div className="panel__header">
        <div>
          <h2 id="troubleshoot-heading" className="panel__title">
            SENSOR CONNECTION TROUBLESHOOTING
          </h2>
          <p className="troubleshoot-sub">
            {sensorConnection.offlineSince
              ? `No connection since ${sensorConnection.offlineSince} · Last recorded reading: ${(
                  sensorConnection.lastValueKwh ?? 0
                ).toFixed(1)} kWh`
              : 'Follow the steps below to restore live readings from your SmartEnergy sensor.'}
          </p>
        </div>
        <Button
          variant="secondary"
          size="compact"
          disabled={isReconnecting}
          onClick={() => setRoute('dashboard')}
        >
          ← Back to Main Menu
        </Button>
      </div>

      {isReconnecting ? (
        <div className="troubleshoot-loading" role="status" aria-live="polite">
          <div className="wizard-radar" aria-hidden="true">
            <span className="wizard-radar__ring" />
            <span className="wizard-radar__ring wizard-radar__ring--delay" />
            <span className="wizard-radar__core" />
          </div>
          <h3 className="troubleshoot-loading__title">Reconnecting to sensor…</h3>
          <p className="troubleshoot-loading__desc">
            Verifying power, Wi-Fi signal, and syncing missed readings. You will return to the Main
            Menu automatically once restored.
          </p>
        </div>
      ) : (
        <>
          <div className="troubleshoot-alert-strip" role="alert">
            <WifiOff size={18} strokeWidth={2} aria-hidden="true" />
            <span>
              <strong>Sensor offline:</strong> Live consumption cannot be measured until connection
              is restored. Any missed period will be marked as a gap in your chart.
            </span>
          </div>

          <ol className="troubleshoot-steps">
            {RECOVERY_STEPS.map((step) => {
              const Icon = step.icon;
              const checked = Boolean(checkedSteps[step.id]);
              return (
                <li
                  key={step.id}
                  className={`troubleshoot-step ${checked ? 'troubleshoot-step--done' : ''}`}
                >
                  <button
                    type="button"
                    className="troubleshoot-step__btn"
                    aria-pressed={checked}
                    onClick={() => toggleStep(step.id)}
                  >
                    <span className="troubleshoot-step__icon" aria-hidden="true">
                      <Icon size={18} strokeWidth={1.9} />
                    </span>
                    <span className="troubleshoot-step__body">
                      <strong className="troubleshoot-step__title">
                        Step {step.number}: {step.title}
                      </strong>
                      <span className="troubleshoot-step__desc">{step.description}</span>
                    </span>
                    <span className="troubleshoot-step__check" aria-hidden="true">
                      {checked ? '✓ Done' : 'Mark done'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="troubleshoot-footer">
            <span className="troubleshoot-progress-note">
              Checklist progress: <strong>{completedCount} / {RECOVERY_STEPS.length}</strong> steps
              reviewed
            </span>
            <div className="troubleshoot-footer__actions">
              <Button variant="secondary" onClick={() => setRoute('dashboard')}>
                Back
              </Button>
              <Button
                variant="primary"
                onClick={() => retrySensorConnection({ returnToDashboard: true })}
              >
                Try again
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
