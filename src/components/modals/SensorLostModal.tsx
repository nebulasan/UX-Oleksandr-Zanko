import { useEffect, useState } from 'react';
import { PlugZap, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useEnergy } from '../../context/EnergyContext';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

const MODAL_STEPS = [
  {
    key: 'power',
    shortLabel: '1. Power',
    title: 'Check sensor power supply',
    description:
      'Verify that your SmartEnergy sensor is securely plugged into a live power outlet and its indicator LED is lit.',
    tip: 'If the LED is completely off, try another wall socket to rule out a tripped breaker.',
    icon: PlugZap,
  },
  {
    key: 'wifi',
    shortLabel: '2. Wi-Fi',
    title: 'Check Wi-Fi network connection',
    description:
      'Make sure your home Wi-Fi router is online and within range of the sensor on a 2.4 GHz network.',
    tip: 'Keep the sensor away from thick concrete walls or heavy metal appliances when possible.',
    icon: Wifi,
  },
  {
    key: 'restart',
    shortLabel: '3. Restart',
    title: 'Restart the SmartEnergy sensor',
    description:
      'Unplug the sensor from power for 10 seconds, then plug it back in and wait until the status light turns steady.',
    tip: 'Once restarted, click "Try again" below to re-establish live telemetry.',
    icon: RefreshCw,
  },
] as const;

export function SensorLostModal() {
  const { sensorConnection, closeLostConnectionModal, retrySensorConnection } = useEnergy();
  const [phase, setPhase] = useState<'alert' | 'steps'>('alert');
  const [stepIndex, setStepIndex] = useState(0);

  const isOpen = sensorConnection.altModalOpen;
  const isReconnecting = sensorConnection.status === 'reconnecting';

  useEffect(() => {
    if (isOpen && sensorConnection.status === 'offline') {
      setPhase('alert');
      setStepIndex(0);
    }
  }, [isOpen, sensorConnection.status]);

  const currentStep = MODAL_STEPS[stepIndex];
  const StepIcon = currentStep.icon;

  return (
    <Modal
      isOpen={isOpen}
      title="Sensor lost connection"
      width={560}
      onClose={isReconnecting ? () => {} : closeLostConnectionModal}
    >
      {phase === 'steps' && !isReconnecting && (
        <div className="wizard-progress wizard-progress--3" aria-label="Recovery progress">
          {MODAL_STEPS.map((st, idx) => (
            <div key={st.key} className="wizard-step">
              <p className="wizard-step__label">{st.shortLabel}</p>
              <div className="wizard-step__track">
                <div
                  className={`wizard-step__fill ${
                    idx <= stepIndex ? 'wizard-step__fill--active' : ''
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {isReconnecting ? (
        <div key="reconnecting" className="wizard-body anim-step-enter" role="status" aria-live="polite">
          <div className="wizard-radar" aria-hidden="true">
            <span className="wizard-radar__ring" />
            <span className="wizard-radar__ring wizard-radar__ring--delay" />
            <span className="wizard-radar__core" />
          </div>
          <h3 className="wizard-body__heading">Reconnecting to sensor…</h3>
          <p className="wizard-body__desc">
            Checking sensor heartbeat and synchronizing telemetry. This window will close
            automatically once connection is restored.
          </p>
        </div>
      ) : phase === 'alert' ? (
        <>
          <div key="alert" className="wizard-body anim-step-enter">
            <div className="lost-modal__badge" aria-hidden="true">
              <WifiOff size={26} strokeWidth={1.9} />
            </div>
            <h3 className="wizard-body__heading">Sensor lost connection</h3>
            <p className="wizard-body__desc">
              No live readings received since{' '}
              <strong>{sensorConnection.offlineSince ?? 'just now'}</strong>. Last recorded
              consumption: <strong>{(sensorConnection.lastValueKwh ?? 0).toFixed(1)} kWh</strong>.
            </p>
            <div className="wizard-guidance wizard-guidance--error">
              <p className="wizard-guidance__title">What happens while offline?</p>
              <p className="wizard-guidance__text">
                Consumption cannot be tracked live until the sensor reconnects. Once restored, the
                interruption will be marked as a data gap on your consumption chart.
              </p>
            </div>
          </div>
          <div className="wizard-footer">
            <div className="wizard-footer__actions">
              <Button variant="secondary" fullWidth onClick={closeLostConnectionModal}>
                Close
              </Button>
              <Button
                variant="primary"
                fullWidth
                autoFocus
                onClick={() => {
                  setPhase('steps');
                  setStepIndex(0);
                }}
              >
                Troubleshoot
              </Button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div key={currentStep.key} className="wizard-body anim-step-enter">
            <div className="lost-modal__step-icon" aria-hidden="true">
              <StepIcon size={24} strokeWidth={1.9} />
            </div>
            <p className="lost-modal__step-meta">
              Step {stepIndex + 1} of {MODAL_STEPS.length}
            </p>
            <h3 className="wizard-body__heading">{currentStep.title}</h3>
            <p className="wizard-body__desc">{currentStep.description}</p>
            <div className="wizard-guidance">
              <p className="wizard-guidance__title">Tip</p>
              <p className="wizard-guidance__text">{currentStep.tip}</p>
            </div>
          </div>
          <div className="wizard-footer">
            <div className="wizard-footer__actions">
              <Button
                variant="secondary"
                fullWidth
                onClick={() => {
                  if (stepIndex === 0) {
                    setPhase('alert');
                  } else {
                    setStepIndex((i) => i - 1);
                  }
                }}
              >
                Back
              </Button>
              {stepIndex < MODAL_STEPS.length - 1 ? (
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => setStepIndex((i) => i + 1)}
                >
                  Next
                </Button>
              ) : (
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => retrySensorConnection()}
                >
                  Try again
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
