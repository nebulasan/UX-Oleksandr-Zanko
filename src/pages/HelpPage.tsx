import { Button } from '../components/ui/Button';
import { useEnergy } from '../context/EnergyContext';

export function HelpPage() {
  const {
    openSensorWizard,
    prepareScenarioPP01,
    prepareScenarioPP02,
    prepareScenarioPP03,
    prepareScenarioPP05,
    prepareScenarioPP05Alt,
    simulateSensorOffline,
    simulateDailyLimitExceeded,
    resetProblemSimulation,
  } = useEnergy();

  return (
    <section className="panel help-panel help-panel--wide" aria-labelledby="help-heading">
      <div className="panel__header">
        <div>
          <h2 id="help-heading" className="panel__title">
            SCENARIO SIMULATOR &amp; HELP
          </h2>
          <p className="troubleshoot-sub">
            Click any scenario button below to automatically prepare the exact starting environment
            for testing or recording.
          </p>
        </div>
        <Button variant="secondary" size="compact" onClick={resetProblemSimulation}>
          Reset environment
        </Button>
      </div>

      <h3 className="help-section-heading">Main Scenarios (PP01 – PP05)</h3>

      <div className="help-scenarios">
        <div className="help-card">
          <h3>PP01: Overview &amp; Collapsed Menu</h3>
          <p>
            Prepares Main Menu with live consumption vs. usual and collapses the sidebar to icons so
            you can expand the menu and navigate to Devices.
          </p>
          <Button variant="secondary" size="compact" onClick={prepareScenarioPP01}>
            Prepare PP01
          </Button>
        </div>

        <div className="help-card">
          <h3>PP02: First Launch (0.00 kW + Init Window)</h3>
          <p>
            Sets Main Menu to uninitialized <strong>0.00 kW</strong> state behind the dimmed
            initialization modal (“Yes, get started” → plug in → search → connected).
          </p>
          <Button variant="secondary" size="compact" onClick={prepareScenarioPP02}>
            Prepare PP02
          </Button>
        </div>

        <div className="help-card">
          <h3>PP03: Unusually High Consumption Alert</h3>
          <p>
            Injects an unread “Unusually high consumption detected” alert on Main Menu &amp;
            Notifications with event detail, “View devices” (sorted by usage), and “Mark as
            resolved”.
          </p>
          <Button variant="secondary" size="compact" onClick={prepareScenarioPP03}>
            Prepare PP03
          </Button>
        </div>

        <div className="help-card">
          <h3>PP05: Set Limit in kWh</h3>
          <p>
            Clears the active limit and opens Limits showing “Your limit is not set” + “Set limit”
            with numeric kWh input and live confirmation.
          </p>
          <Button variant="secondary" size="compact" onClick={prepareScenarioPP05}>
            Prepare PP05 (kWh)
          </Button>
        </div>

        <div className="help-card">
          <h3>PP05 (Alt): Set Limit in €</h3>
          <p>
            Clears the active limit and opens Money with today’s &amp; monthly cost, “Your limit is
            not set”, and “Set limit in €” with live kWh conversion synced to Limits.
          </p>
          <Button variant="secondary" size="compact" onClick={prepareScenarioPP05Alt}>
            Prepare PP05 Alt (€)
          </Button>
        </div>
      </div>

      <h3 className="help-section-heading">Problem Scenarios (PP04 &amp; Edge Cases)</h3>

      <div className="help-scenarios">
        <div className="help-card help-card--featured">
          <h3>PP04: Sensor Offline (Card + Recovery Screen)</h3>
          <p>
            Replaces Today’s Consumption with “No connection since [time]” + last value, opens the
            dedicated troubleshooting screen (Power, Wi-Fi, Restart), reconnecting loader, and marks
            the gap in the chart.
          </p>
          <Button
            variant="primary"
            size="compact"
            onClick={() => simulateSensorOffline('card')}
          >
            Prepare PP04 (Offline Card)
          </Button>
        </div>

        <div className="help-card help-card--featured">
          <h3>PP04 (Alt): Lost Connection Modal</h3>
          <p>
            Opens the “Sensor lost connection” overlay modal above Main Menu, walks step-by-step
            through Power → Wi-Fi → Restart (“Next” → “Try again”), runs loader, and marks the chart
            gap.
          </p>
          <Button
            variant="primary"
            size="compact"
            onClick={() => simulateSensorOffline('modal')}
          >
            Prepare PP04 Alt (Modal)
          </Button>
        </div>

        <div className="help-card">
          <h3>Sensor Setup Error: Not Connected</h3>
          <p>
            Triggers the non-standard pairing failure (“Sensor not connected”) inside the sensor
            setup wizard with recovery guidance and retry controls.
          </p>
          <Button
            variant="secondary"
            size="compact"
            onClick={() => openSensorWizard('not-connected')}
          >
            Prepare Pairing Error
          </Button>
        </div>

        <div className="help-card">
          <h3>Daily Limit Exceeded Warning</h3>
          <p>
            Lowers the daily threshold below current consumption to preview the over-limit alert
            banner, warning KPI cards, and highlighted chart bars.
          </p>
          <Button
            variant="secondary"
            size="compact"
            onClick={simulateDailyLimitExceeded}
          >
            Prepare Limit Exceeded
          </Button>
        </div>
      </div>
    </section>
  );
}
