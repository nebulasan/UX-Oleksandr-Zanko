import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '../components/ui/Button';
import { useEnergy } from '../context/EnergyContext';

export function LimitsPage() {
  const { limits, tariff, updateLimits, todayConsumptionKwh } = useEnergy();
  const [editingUnset, setEditingUnset] = useState(false);
  const [dailyText, setDailyText] = useState(String(limits.dailyKwh));
  const [monthlyText, setMonthlyText] = useState(String(limits.monthlyKwh));
  const [errors, setErrors] = useState<{ daily?: string; monthly?: string }>({});

  const dailyInputRef = useRef<HTMLInputElement>(null);
  const monthlyInputRef = useRef<HTMLInputElement>(null);

  const dailyRangeId = useId();
  const dailyNumberId = useId();
  const dailyErrId = useId();
  const monthlyRangeId = useId();
  const monthlyNumberId = useId();
  const monthlyErrId = useId();

  useEffect(() => {
    setDailyText(String(limits.dailyKwh));
    setMonthlyText(String(limits.monthlyKwh));
    if (!limits.isSet) {
      setEditingUnset(false);
    }
  }, [limits.dailyKwh, limits.monthlyKwh, limits.isSet]);

  const parsedDaily = Number.parseFloat(dailyText);
  const parsedMonthly = Number.parseFloat(monthlyText);
  const dailyValid = !Number.isNaN(parsedDaily) && parsedDaily > 0;
  const monthlyValid = !Number.isNaN(parsedMonthly) && parsedMonthly > 0;

  const sliderDailyMax = Math.max(60, dailyValid ? Math.ceil(parsedDaily) : 60);
  const sliderMonthlyMax = Math.max(1200, monthlyValid ? Math.ceil(parsedMonthly) : 1200);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { daily?: string; monthly?: string } = {};
    if (!dailyValid) {
      nextErrors.daily = 'Enter any daily limit greater than 0 kWh.';
    }
    if (!monthlyValid) {
      nextErrors.monthly = 'Enter any monthly limit greater than 0 kWh.';
    }

    if (nextErrors.daily || nextErrors.monthly) {
      setErrors(nextErrors);
      if (nextErrors.daily) dailyInputRef.current?.focus();
      else if (nextErrors.monthly) monthlyInputRef.current?.focus();
      return;
    }

    setErrors({});
    updateLimits({
      dailyKwh: Number(parsedDaily.toFixed(1)),
      monthlyKwh: Math.round(parsedMonthly),
    });
    setEditingUnset(false);
  };

  const willExceed = dailyValid && todayConsumptionKwh > parsedDaily;
  const showForm = limits.isSet || editingUnset;
  const displayedMonthlyEur =
    limits.monthlyEur !== null ? limits.monthlyEur : Number((limits.monthlyKwh * tariff).toFixed(2));

  return (
    <section className="panel limits-panel" aria-labelledby="limits-heading">
      <div className="panel__header">
        <h2 id="limits-heading" className="panel__title">
          LIMITS SETTINGS (Lim ↑)
        </h2>
      </div>

      {!showForm ? (
        <div className="unset-limit-box">
          <p className="unset-limit-box__title">Your limit is not set</p>
          <p className="unset-limit-box__desc">
            Set a daily and monthly energy limit in kWh to track progress and receive warnings when
            consumption exceeds your threshold.
          </p>
          <Button
            variant="primary"
            onClick={() => {
              setEditingUnset(true);
              window.setTimeout(() => dailyInputRef.current?.focus(), 60);
            }}
          >
            Set limit
          </Button>
        </div>
      ) : (
        <>
          {limits.isSet && (
            <div className="active-limit-summary" role="status">
              <span>
                <strong>Active limit:</strong> {limits.dailyKwh.toFixed(1)} kWh/day ·{' '}
                {limits.monthlyKwh} kWh/month (€{displayedMonthlyEur.toFixed(2)}/mo)
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="slider-block">
              <div className="slider-block__header">
                <label htmlFor={dailyNumberId}>Daily kWh Threshold</label>
                <div className="limit-input-wrap">
                  <input
                    ref={dailyInputRef}
                    id={dailyNumberId}
                    type="number"
                    step="0.5"
                    min="0.1"
                    className="field-input limit-number-input"
                    value={dailyText}
                    aria-invalid={errors.daily ? 'true' : 'false'}
                    aria-describedby={errors.daily ? dailyErrId : undefined}
                    onChange={(e) => {
                      setDailyText(e.target.value);
                      if (errors.daily) setErrors((prev) => ({ ...prev, daily: undefined }));
                    }}
                  />
                  <span className="limit-unit">kWh</span>
                </div>
              </div>

              <input
                id={dailyRangeId}
                type="range"
                className="se-range"
                aria-label="Daily kWh Threshold slider"
                min={1}
                max={sliderDailyMax}
                step={0.5}
                value={dailyValid ? Math.min(Math.max(parsedDaily, 1), sliderDailyMax) : 1}
                onChange={(e) => {
                  setDailyText(e.target.value);
                  if (errors.daily) setErrors((prev) => ({ ...prev, daily: undefined }));
                }}
              />

              {errors.daily && (
                <p id={dailyErrId} className="field-error" role="alert">
                  {errors.daily}
                </p>
              )}

              {willExceed && (
                <p className="field-error" role="alert">
                  Warning: Today’s consumption ({todayConsumptionKwh.toFixed(1)} kWh) exceeds this
                  daily limit (+{(todayConsumptionKwh - parsedDaily).toFixed(1)} kWh).
                </p>
              )}
            </div>

            <div className="slider-block">
              <div className="slider-block__header">
                <label htmlFor={monthlyNumberId}>Monthly kWh Threshold</label>
                <div className="limit-input-wrap">
                  <input
                    ref={monthlyInputRef}
                    id={monthlyNumberId}
                    type="number"
                    step="10"
                    min="1"
                    className="field-input limit-number-input"
                    value={monthlyText}
                    aria-invalid={errors.monthly ? 'true' : 'false'}
                    aria-describedby={errors.monthly ? monthlyErrId : undefined}
                    onChange={(e) => {
                      setMonthlyText(e.target.value);
                      if (errors.monthly) setErrors((prev) => ({ ...prev, monthly: undefined }));
                    }}
                  />
                  <span className="limit-unit">kWh</span>
                </div>
              </div>

              <input
                id={monthlyRangeId}
                type="range"
                className="se-range"
                aria-label="Monthly kWh Threshold slider"
                min={10}
                max={sliderMonthlyMax}
                step={10}
                value={monthlyValid ? Math.min(Math.max(parsedMonthly, 10), sliderMonthlyMax) : 10}
                onChange={(e) => {
                  setMonthlyText(e.target.value);
                  if (errors.monthly) setErrors((prev) => ({ ...prev, monthly: undefined }));
                }}
              />

              {monthlyValid && (
                <p className="limit-conversion-hint">
                  Estimated monthly budget: <strong>€ {(parsedMonthly * tariff).toFixed(2)}</strong>{' '}
                  at €{tariff.toFixed(2)} / kWh
                </p>
              )}

              {errors.monthly && (
                <p id={monthlyErrId} className="field-error" role="alert">
                  {errors.monthly}
                </p>
              )}
            </div>

            <div className="form-actions">
              <Button type="submit" variant="primary">
                Apply Limits
              </Button>
              {!limits.isSet && (
                <Button variant="secondary" onClick={() => setEditingUnset(false)}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </>
      )}
    </section>
  );
}
