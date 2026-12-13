interface StatusBadgeProps {
  isOn: boolean;
  deviceName: string;
  onToggle: () => void;
  size?: 'default' | 'large';
}

export function StatusBadge({
  isOn,
  deviceName,
  onToggle,
  size = 'default',
}: StatusBadgeProps) {
  return (
    <button
      type="button"
      className={`se-status-badge ${isOn ? 'se-status-badge--on' : 'se-status-badge--off'} ${
        size === 'large' ? 'se-status-badge--lg' : ''
      }`}
      aria-pressed={isOn}
      aria-label={`Toggle ${deviceName}, currently ${isOn ? 'ON' : 'OFF'}`}
      onClick={onToggle}
    >
      <span key={isOn ? 'on' : 'off'} className="se-status-badge__label">
        {isOn ? 'ON' : 'OFF'}
      </span>
    </button>
  );
}
