import {
  Coffee,
  Fan,
  Flame,
  Lightbulb,
  Monitor,
  Snowflake,
  Thermometer,
  Waves,
  Zap,
} from 'lucide-react';
import devicePlugIcon from '../../assets/device-plug.svg';
import type { DeviceIconId } from '../../types/energy';

export const DEVICE_ICON_OPTIONS: { id: DeviceIconId; label: string }[] = [
  { id: 'plug', label: 'Plug' },
  { id: 'flame', label: 'Heater / Boiler' },
  { id: 'waves', label: 'Washer' },
  { id: 'snowflake', label: 'Fridge / AC' },
  { id: 'monitor', label: 'PC / TV' },
  { id: 'coffee', label: 'Kettle / Kitchen' },
  { id: 'lightbulb', label: 'Lighting' },
  { id: 'zap', label: 'Charger' },
  { id: 'fan', label: 'Fan' },
  { id: 'thermometer', label: 'Climate' },
];

interface DeviceIconProps {
  icon: DeviceIconId;
  size?: number;
}

export function DeviceIcon({ icon, size = 20 }: DeviceIconProps) {
  switch (icon) {
    case 'plug':
      return (
        <img
          src={devicePlugIcon}
          alt=""
          width={size}
          height={size}
          className="device-svg-icon"
          aria-hidden="true"
        />
      );
    case 'flame':
      return <Flame size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'waves':
      return <Waves size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'snowflake':
      return <Snowflake size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'monitor':
      return <Monitor size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'coffee':
      return <Coffee size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'lightbulb':
      return <Lightbulb size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'zap':
      return <Zap size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'fan':
      return <Fan size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'thermometer':
      return <Thermometer size={size} strokeWidth={1.85} aria-hidden="true" />;
  }
}

interface DeviceIconPickerProps {
  value: DeviceIconId;
  onChange: (icon: DeviceIconId) => void;
  compact?: boolean;
}

export function DeviceIconPicker({
  value,
  onChange,
  compact = false,
}: DeviceIconPickerProps) {
  return (
    <div
      className={`icon-picker-grid ${compact ? 'icon-picker-grid--compact' : ''}`}
      role="radiogroup"
      aria-label="Choose device icon"
    >
      {DEVICE_ICON_OPTIONS.map((opt) => {
        const selected = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={opt.label}
            title={opt.label}
            className={`icon-picker-btn ${selected ? 'icon-picker-btn--selected' : ''}`}
            onClick={() => onChange(opt.id)}
          >
            <DeviceIcon icon={opt.id} size={compact ? 17 : 19} />
          </button>
        );
      })}
    </div>
  );
}
