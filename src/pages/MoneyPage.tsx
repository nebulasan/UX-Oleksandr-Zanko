import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '../components/ui/Button';
import { useEnergy } from '../context/EnergyContext';

export function MoneyPage() {
  const {
    devices,
    tariff,
    setTariff,
    todayEstimatedCost,
    projectedMonthlyCost,
    limits,
    setMonthlyEuroLimit,
  } = useEnergy();

  const [tariffInput, setTariffInput] = useState(tariff.toFixed(2));
  const [tariffError, setTariffError] = useState<string | null>(null);

  const [editingEuroLimit, setEditingEuroLimit] = useState(false);
  const [euroLimitText, setEuroLimitText] = useState(
    limits.monthlyEur !== null ? String(limits.monthlyEur) : '25'
  );
  const [euroError, setEuroError] = useState<string | null>(null);

  const euroInputRef = useRef<HTMLInputElement>(null);
  const tariffId = useId();
  const tariffErrId = useId();
  const euroLimitId = useId();
  const euroErrId = useId();

  useEffect(() => {
    if (!limits.isSet) {
      setEditingEuroLimit(false);
    }
  }, [limits.isSet]);

  const handleTariffChange = (raw: string) => {
    setTariffInput(raw);
    const parsed = Number.parseFloat(raw);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 10) {
      setTariffError('Enter a tariff between €0.00 and €10.00 / kWh.');
      return;
    }
    setTariffError(null);
    setTariff(parsed);
  };

  const parsedEuro = Number.parseFloat(euroLimitText);
  const euroValid = !Number.isNaN(parsedEuro) && parsedEuro > 0;
  const safeTariff = tariff > 0 ? tariff : 0.2;
  const approxMonthlyKwh = euroValid ? Math.max(1, Math.round(parsedEuro / safeTariff)) : null;
  const approxDailyKwh =
    approxMonthlyKwh !== null ? Number((approxMonthlyKwh / 30).toFixed(1)) : null;

  const handleSaveEuroLimit = (e: FormEvent) => {
    e.preventDefault();
    if (!euroValid) {
      setEuroError('Enter a monthly budget greater than €0.');
      euroInputRef.current?.focus();
      return;
    }
    setEuroError(null);
    setMonthlyEuroLimit(parsedEuro);
    setEditingEuroLimit(false);
  };

  const activeMonthlyEur =
    limits.monthlyEur !== null
      ? limits.monthlyEur
      : Number((limits.monthlyKwh * safeTariff).toFixed(2));

  return (
    <section className="panel money-panel" aria-labelledby="money-heading">
      <div className="money-header">
        <div className="money-totals">
          <div>
            <h2 id="money-heading" className="money-total__label">
              TODAY’S COST
            </h2>
            <p key={todayEstimatedCost} className="money-total__value anim-value-pop">
              € {todayEstimatedCost.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="money-total__label">PROJECTED MONTHLY COST</p>
            <p key={projectedMonthlyCost} className="money-total__value anim-value-pop">
              € {projectedMonthlyCost.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="field-group" style={{ alignItems: 'flex-end' }}>
          <div className="money-tariff">
            <label htmlFor={tariffId} className="field-label">
              Tariff (€/kWh):
            </label>
            <input
              id={tariffId}
              type="number"
              step="0.01"
              min="0"
              max="10"
              className="field-input money-tariff__input"
              value={tariffInput}
              aria-invalid={tariffError ? 'true' : 'false'}
              aria-describedby={tariffError ? tariffErrId : undefined}
              onChange={(e) => handleTariffChange(e.target.value)}
            />
          </div>
          {tariffError && (
            <p id={tariffErrId} className="field-error" role="alert">
              {tariffError}
            </p>
          )}
        </div>
      </div>

      {/* PP05 Alt: Monthly Limit in EUR with live kWh conversion */}
      <div className="money-budget-box">
        {!limits.isSet && !editingEuroLimit ? (
          <div className="money-budget-row">
            <div>
              <p className="money-budget-title">Your limit is not set</p>
              <p className="money-budget-sub">
                Set a monthly spending budget in € — we will automatically convert it into kWh.
              </p>
            </div>
            <Button
              variant="primary"
              size="compact"
              onClick={() => {
                setEditingEuroLimit(true);
                window.setTimeout(() => euroInputRef.current?.focus(), 60);
              }}
            >
              Set limit in €
            </Button>
          </div>
        ) : editingEuroLimit ? (
          <form className="money-budget-form" onSubmit={handleSaveEuroLimit} noValidate>
            <div className="money-budget-form__row">
              <label htmlFor={euroLimitId} className="field-label">
                Monthly limit (€):
              </label>
              <div className="limit-input-wrap">
                <input
                  ref={euroInputRef}
                  id={euroLimitId}
                  type="number"
                  step="1"
                  min="1"
                  className="field-input limit-number-input"
                  value={euroLimitText}
                  aria-invalid={euroError ? 'true' : 'false'}
                  aria-describedby={euroError ? euroErrId : undefined}
                  onChange={(e) => {
                    setEuroLimitText(e.target.value);
                    if (euroError) setEuroError(null);
                  }}
                />
                <span className="limit-unit">€</span>
              </div>
              <Button type="submit" variant="primary" size="compact">
                Save limit
              </Button>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => setEditingEuroLimit(false)}
              >
                Cancel
              </Button>
            </div>

            {approxMonthlyKwh !== null && approxDailyKwh !== null && (
              <p className="limit-conversion-hint" role="status">
                Corresponds to approximately <strong>{approxMonthlyKwh} kWh / month</strong> (≈{' '}
                <strong>{approxDailyKwh.toFixed(1)} kWh / day</strong>) at €{safeTariff.toFixed(2)}{' '}
                / kWh
              </p>
            )}

            {euroError && (
              <p id={euroErrId} className="field-error" role="alert">
                {euroError}
              </p>
            )}
          </form>
        ) : (
          <div className="money-budget-row">
            <div>
              <p className="money-budget-title">
                Monthly limit: € {activeMonthlyEur.toFixed(2)} / mo
              </p>
              <p className="money-budget-sub">
                Corresponds to {limits.monthlyKwh} kWh/month ({limits.dailyKwh.toFixed(1)} kWh/day)
                {projectedMonthlyCost > activeMonthlyEur ? ' · ⚠ Projected spend exceeds limit' : ''}
              </p>
            </div>
            <Button
              variant="secondary"
              size="compact"
              onClick={() => {
                setEuroLimitText(String(activeMonthlyEur));
                setEditingEuroLimit(true);
                window.setTimeout(() => euroInputRef.current?.focus(), 60);
              }}
            >
              Change limit (€)
            </Button>
          </div>
        )}
      </div>

      <div className="money-list">
        {devices.map((device) => {
          const monthlyEuro = device.isOn ? device.powerKwh * 30 * tariff : 0;
          const overBudget =
            device.isOn &&
            device.monthlyLimitEur !== null &&
            monthlyEuro > device.monthlyLimitEur;
          return (
            <div
              key={device.id}
              className={`money-row ${overBudget ? 'money-row--warn' : ''}`}
            >
              <span>
                {device.name} ({device.isOn ? `${device.powerKwh.toFixed(1)} kWh/day` : 'OFF'})
                {device.monthlyLimitEur !== null && (
                  <span className="money-row__limit">
                    {' '}
                    · Budget €{device.monthlyLimitEur.toFixed(2)}/mo
                    {overBudget ? ' ⚠' : ''}
                  </span>
                )}
              </span>
              <strong>€ {monthlyEuro.toFixed(2)} / mo</strong>
            </div>
          );
        })}
      </div>
    </section>
  );
}
