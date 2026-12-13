import { useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '../components/ui/Button';
import { useEnergy } from '../context/EnergyContext';
import { useTheme, type ThemePreference } from '../context/ThemeContext';

export function AccountPage() {
  const { username, setUsername } = useEnergy();
  const { preference, systemTheme, setPreference } = useTheme();
  const [value, setValue] = useState(username);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = useId();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim()) {
      setError('Display username cannot be empty.');
      inputRef.current?.focus();
      return;
    }
    setError(null);
    setUsername(value);
  };

  const themeOptions: { value: ThemePreference; label: string }[] = [
    { value: 'system', label: `System (${systemTheme})` },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  return (
    <div className="form-stack" style={{ maxWidth: 460 }}>
      <section className="panel" aria-labelledby="account-heading">
        <div className="panel__header">
          <h2 id="account-heading" className="panel__title">
            ACCOUNT / ÚČET
          </h2>
        </div>

        <form className="form-stack" style={{ gap: 16 }} onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor={inputId} className="field-label">
              Display Username (updates &quot;Hello! {'{username}'}&quot;)
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              className="field-input"
              value={value}
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? errorId : undefined}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError(null);
              }}
            />
            {error && (
              <p id={errorId} className="field-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="form-actions">
            <Button type="submit" variant="primary">
              Update Profile
            </Button>
          </div>
        </form>
      </section>

      <section className="panel" aria-labelledby="theme-settings-heading">
        <div className="panel__header">
          <h2 id="theme-settings-heading" className="panel__title">
            THEME SETTINGS
          </h2>
        </div>

        <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--color-text-secondary)' }}>
          Choose how SmartEnergy looks. You can also toggle themes anytime from the top bar.
        </p>

        <div className="suggestions-row" role="radiogroup" aria-label="Color theme">
          {themeOptions.map((opt) => {
            const active = preference === opt.value;
            return (
              <Button
                key={opt.value}
                variant={active ? 'primary' : 'secondary'}
                role="radio"
                aria-checked={active}
                onClick={() => setPreference(opt.value)}
              >
                {opt.label}
              </Button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
