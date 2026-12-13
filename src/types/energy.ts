export type AppRoute =
  | 'dashboard'
  | 'devices'
  | 'rooms'
  | 'graphs'
  | 'new-device'
  | 'limits'
  | 'money'
  | 'help'
  | 'notifications'
  | 'account'
  | 'troubleshoot';

export type SensorConnectionStatus = 'online' | 'offline' | 'reconnecting';

export interface ChartGapInfo {
  fromTime: string;
  toTime: string;
  dayLabel: string;
}

export interface SensorConnectionState {
  status: SensorConnectionStatus;
  offlineSince: string | null;
  lastValueKwh: number | null;
  altModalOpen: boolean;
  chartGap: ChartGapInfo | null;
}

export type DeviceSortMode = 'default' | 'room' | 'cons_asc' | 'cons_desc';

export type GraphPeriod = 'day' | 'week' | 'month';

export type SensorSetupStep =
  | 'welcome'
  | 'power-on'
  | 'searching'
  | 'connected'
  | 'not-connected';

export type DeviceIconId =
  | 'plug'
  | 'flame'
  | 'waves'
  | 'snowflake'
  | 'monitor'
  | 'coffee'
  | 'lightbulb'
  | 'zap'
  | 'fan'
  | 'thermometer';

export interface Device {
  id: string;
  name: string;
  initials: string;
  icon: DeviceIconId;
  room: string | null; // null represents Unassigned
  powerKwh: number;
  isOn: boolean;
  notifMessage: string | null;
  dailyLimitKwh: number | null;
  monthlyLimitEur: number | null;
}

export interface NotificationDetail {
  peakKwh: number;
  probableSource: string;
  eventTime: string;
  resolvable?: boolean;
}

export interface NotificationItem {
  id: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity?: 'info' | 'warning' | 'error';
  detail?: NotificationDetail;
}

export interface LimitsConfig {
  dailyKwh: number;
  monthlyKwh: number;
  monthlyEur: number | null;
  isSet: boolean;
}

export interface ChartBreakdownItem {
  name: string;
  kwh: number;
}

export interface ChartPoint {
  label: string;
  shortLabel: string;
  fullLabel: string;
  value: number;
  peakWindow: string;
  topDevice: string;
  breakdown: ChartBreakdownItem[];
}
