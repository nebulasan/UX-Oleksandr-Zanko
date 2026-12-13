import { useEffect, useState, type ReactNode } from 'react';
import { useEnergy } from '../../context/EnergyContext';
import { SensorLostModal } from '../modals/SensorLostModal';
import { SensorSetupModal } from '../modals/SensorSetupModal';
import { Button } from '../ui/Button';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

const STEP_NAMES = {
  welcome: 'Step 1 · Welcome',
  'power-on': 'Step 2 · Power on',
  searching: 'Step 3 · Search ',
  connected: 'Step 4 · Connected',
  'not-connected': 'Connection error',
};

export function AppShell({ children }: { children: ReactNode }) {
  const {
    statusBanner,
    clearStatusBanner,
    isOverDailyLimit,
    todayConsumptionKwh,
    limits,
    sensorWizard,
    resumeSensorWizard,
    closeSensorWizard,
  } = useEnergy();

  const [renderedBanner, setRenderedBanner] = useState<string | null>(statusBanner);

  useEffect(() => {
    if (statusBanner) {
      setRenderedBanner(statusBanner);
    } else if (renderedBanner) {
      const t = window.setTimeout(() => setRenderedBanner(null), 340);
      return () => window.clearTimeout(t);
    }
  }, [statusBanner, renderedBanner]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="visually-hidden skip-link">
        Skip to main content
      </a>

      <TopBar />

      <div className="app-body">
        <Sidebar />

        <main id="main-content" className="app-main" tabIndex={-1}>
          <div
            className={`banner-collapse-wrap ${
              isOverDailyLimit ? 'banner-collapse-wrap--open' : ''
            }`}
            aria-hidden={!isOverDailyLimit}
          >
            <div className="banner-collapse-inner">
              {isOverDailyLimit && (
                <div className="status-banner status-banner--danger" role="alert">
                  <span>
                    Daily energy limit exceeded: {todayConsumptionKwh.toFixed(1)} kWh used out of{' '}
                    {limits.dailyKwh.toFixed(1)} kWh threshold. Turn off high-load devices or adjust
                    your limit.
                  </span>
                </div>
              )}
            </div>
          </div>

          <div
            className={`banner-collapse-wrap ${
              statusBanner ? 'banner-collapse-wrap--open' : ''
            }`}
            aria-hidden={!statusBanner}
          >
            <div className="banner-collapse-inner">
              {renderedBanner && (
                <div className="status-banner" role="status" aria-live="polite">
                  <span>{renderedBanner}</span>
                  <button
                    type="button"
                    className="status-banner__close"
                    tabIndex={statusBanner ? 0 : -1}
                    aria-label="Dismiss status message"
                    onClick={clearStatusBanner}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>

          {children}
        </main>
      </div>

      <SensorSetupModal />
      <SensorLostModal />

      <aside
        className={`sensor-resume-pill ${
          sensorWizard.isMinimized ? 'sensor-resume-pill--visible' : ''
        }`}
        aria-label="Minimized sensor setup"
        aria-hidden={!sensorWizard.isMinimized}
      >
        <span>
          <strong>Sensor setup</strong> · {STEP_NAMES[sensorWizard.step]}
        </span>
        <Button
          variant="primary"
          size="compact"
          tabIndex={sensorWizard.isMinimized ? 0 : -1}
          onClick={resumeSensorWizard}
        >
          Resume
        </Button>
        <Button
          variant="secondary"
          size="compact"
          tabIndex={sensorWizard.isMinimized ? 0 : -1}
          onClick={closeSensorWizard}
        >
          Dismiss
        </Button>
      </aside>
    </div>
  );
}
