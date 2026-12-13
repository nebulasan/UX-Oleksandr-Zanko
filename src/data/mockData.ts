import type { ChartPoint, Device, GraphPeriod, LimitsConfig, NotificationItem } from '../types/energy';

export const INITIAL_ROOMS: string[] = ['Bathroom', 'Kitchen', 'Office'];

export const SUGGESTED_ROOM_NAMES: string[] = ['Living Room', 'Bedroom', 'Garage'];

export const INITIAL_DEVICES: Device[] = [
  {
    id: 'dev-boiler',
    name: 'Boiler',
    initials: 'BO',
    icon: 'flame',
    room: 'Bathroom',
    powerKwh: 3.0,
    isOn: true,
    notifMessage: 'notif area: Peak heating load detected',
    dailyLimitKwh: null,
    monthlyLimitEur: null,
  },
  {
    id: 'dev-washing-machine',
    name: 'Washing Machine',
    initials: 'WA',
    icon: 'waves',
    room: 'Bathroom',
    powerKwh: 1.8,
    isOn: true,
    notifMessage: 'notif area: Eco cycle running',
    dailyLimitKwh: null,
    monthlyLimitEur: null,
  },
  {
    id: 'dev-fridge',
    name: 'Fridge',
    initials: 'FR',
    icon: 'snowflake',
    room: 'Kitchen',
    powerKwh: 1.2,
    isOn: true,
    notifMessage: null,
    dailyLimitKwh: null,
    monthlyLimitEur: null,
  },
  {
    id: 'dev-gaming-pc',
    name: 'Gaming PC',
    initials: 'GA',
    icon: 'monitor',
    room: 'Office',
    powerKwh: 0.6,
    isOn: false,
    notifMessage: 'notif area: Standby mode',
    dailyLimitKwh: null,
    monthlyLimitEur: null,
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    message: 'Boiler: 3.0 kWh peak load',
    timestamp: '12 min ago',
    read: false,
    severity: 'warning',
  },
  {
    id: 'notif-2',
    message: 'Daily consumption reached 71% of limit',
    timestamp: '2 hours ago',
    read: false,
    severity: 'warning',
  },
  {
    id: 'notif-3',
    message: 'New tariff €0.20/kWh applied',
    timestamp: 'Yesterday',
    read: true,
    severity: 'info',
  },
];

export const INITIAL_LIMITS: LimitsConfig = {
  dailyKwh: 20.0,
  monthlyKwh: 450,
  monthlyEur: null,
  isSet: true,
};

export const INITIAL_TARIFF = 0.2;

/**
 * Base daily consumption accumulated earlier in the day (kWh).
 * With initial active load of 6.0 kWh (Boiler 3.0 + Washing Machine 1.8 + Fridge 1.2),
 * total today's consumption is 8.1 + 6.0 = 14.1 kWh (71% of 20.0 kWh limit, €2.82 at €0.20/kWh),
 * matching the Figma Main Menu values exactly while still updating dynamically when devices toggle.
 */
export const BASE_DAILY_CONSUMPTION_KWH = 8.1;

export const GRAPH_DATA: Record<GraphPeriod, { maxScale: number; points: ChartPoint[] }> = {
  day: {
    maxScale: 5.2,
    points: [
      {
        label: '00:00',
        shortLabel: '00',
        fullLabel: '00:00 – 04:00 (Night)',
        value: 1.1,
        peakWindow: '00:30 – 01:15',
        topDevice: 'Fridge',
        breakdown: [
          { name: 'Fridge', kwh: 0.6 },
          { name: 'Boiler', kwh: 0.3 },
          { name: 'Standby', kwh: 0.2 },
        ],
      },
      {
        label: '04:00',
        shortLabel: '04',
        fullLabel: '04:00 – 08:00 (Early morning)',
        value: 0.9,
        peakWindow: '06:45 – 07:30',
        topDevice: 'Fridge',
        breakdown: [
          { name: 'Fridge', kwh: 0.5 },
          { name: 'Boiler', kwh: 0.3 },
          { name: 'Standby', kwh: 0.1 },
        ],
      },
      {
        label: '08:00',
        shortLabel: '08',
        fullLabel: '08:00 – 12:00 (Morning)',
        value: 3.4,
        peakWindow: '08:15 – 09:30',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 1.6 },
          { name: 'Washing Machine', kwh: 1.1 },
          { name: 'Fridge', kwh: 0.7 },
        ],
      },
      {
        label: '12:00',
        shortLabel: '12',
        fullLabel: '12:00 – 16:00 (Afternoon)',
        value: 2.8,
        peakWindow: '13:00 – 14:15',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 1.1 },
          { name: 'Washing Machine', kwh: 0.9 },
          { name: 'Fridge', kwh: 0.5 },
          { name: 'Gaming PC', kwh: 0.3 },
        ],
      },
      {
        label: '16:00',
        shortLabel: '16',
        fullLabel: '16:00 – 20:00 (Evening)',
        value: 3.9,
        peakWindow: '18:00 – 19:30',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 1.7 },
          { name: 'Washing Machine', kwh: 1.0 },
          { name: 'Fridge', kwh: 0.7 },
          { name: 'Gaming PC', kwh: 0.5 },
        ],
      },
      {
        label: '20:00',
        shortLabel: '20',
        fullLabel: '20:00 – 24:00 (Late evening)',
        value: 4.5,
        peakWindow: '20:30 – 22:00',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 2.0 },
          { name: 'Washing Machine', kwh: 1.1 },
          { name: 'Gaming PC', kwh: 0.8 },
          { name: 'Fridge', kwh: 0.6 },
        ],
      },
    ],
  },
  week: {
    maxScale: 24,
    points: [
      {
        label: 'Mon',
        shortLabel: 'M',
        fullLabel: 'Monday',
        value: 14.2,
        peakWindow: '18:00 – 20:00',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 6.4 },
          { name: 'Washing Machine', kwh: 3.4 },
          { name: 'Fridge', kwh: 2.9 },
          { name: 'Gaming PC', kwh: 1.5 },
        ],
      },
      {
        label: 'Tue',
        shortLabel: 'T',
        fullLabel: 'Tuesday',
        value: 16.5,
        peakWindow: '19:00 – 21:00',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 7.4 },
          { name: 'Washing Machine', kwh: 4.2 },
          { name: 'Fridge', kwh: 2.9 },
          { name: 'Gaming PC', kwh: 2.0 },
        ],
      },
      {
        label: 'Wed',
        shortLabel: 'W',
        fullLabel: 'Wednesday',
        value: 13.0,
        peakWindow: '08:00 – 10:00',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 5.8 },
          { name: 'Washing Machine', kwh: 2.9 },
          { name: 'Fridge', kwh: 2.8 },
          { name: 'Gaming PC', kwh: 1.5 },
        ],
      },
      {
        label: 'Thu',
        shortLabel: 'T',
        fullLabel: 'Thursday',
        value: 18.4,
        peakWindow: '18:30 – 20:30',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 8.3 },
          { name: 'Washing Machine', kwh: 4.7 },
          { name: 'Fridge', kwh: 3.0 },
          { name: 'Gaming PC', kwh: 2.4 },
        ],
      },
      {
        label: 'Fri',
        shortLabel: 'F',
        fullLabel: 'Friday',
        value: 15.8,
        peakWindow: '17:30 – 19:30',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 7.1 },
          { name: 'Washing Machine', kwh: 3.8 },
          { name: 'Fridge', kwh: 2.9 },
          { name: 'Gaming PC', kwh: 2.0 },
        ],
      },
      {
        label: 'Sat',
        shortLabel: 'S',
        fullLabel: 'Saturday',
        value: 21.0,
        peakWindow: '14:00 – 17:00',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 9.2 },
          { name: 'Washing Machine', kwh: 5.8 },
          { name: 'Fridge', kwh: 3.1 },
          { name: 'Gaming PC', kwh: 2.9 },
        ],
      },
      {
        label: 'Sun',
        shortLabel: 'S',
        fullLabel: 'Sunday',
        value: 17.2,
        peakWindow: '19:00 – 21:00',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 7.8 },
          { name: 'Washing Machine', kwh: 4.3 },
          { name: 'Fridge', kwh: 3.0 },
          { name: 'Gaming PC', kwh: 2.1 },
        ],
      },
    ],
  },
  month: {
    maxScale: 136,
    points: [
      {
        label: 'Week 1',
        shortLabel: 'W1',
        fullLabel: 'Week 1 (Days 1–7)',
        value: 98,
        peakWindow: 'Saturday · 18:00',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 44.0 },
          { name: 'Washing Machine', kwh: 24.5 },
          { name: 'Fridge', kwh: 19.5 },
          { name: 'Gaming PC', kwh: 10.0 },
        ],
      },
      {
        label: 'Week 2',
        shortLabel: 'W2',
        fullLabel: 'Week 2 (Days 8–14)',
        value: 112,
        peakWindow: 'Thursday · 19:00',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 51.0 },
          { name: 'Washing Machine', kwh: 28.0 },
          { name: 'Fridge', kwh: 20.5 },
          { name: 'Gaming PC', kwh: 12.5 },
        ],
      },
      {
        label: 'Week 3',
        shortLabel: 'W3',
        fullLabel: 'Week 3 (Days 15–21)',
        value: 105,
        peakWindow: 'Sunday · 17:00',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 47.5 },
          { name: 'Washing Machine', kwh: 26.0 },
          { name: 'Fridge', kwh: 20.0 },
          { name: 'Gaming PC', kwh: 11.5 },
        ],
      },
      {
        label: 'Week 4',
        shortLabel: 'W4',
        fullLabel: 'Week 4 (Days 22–28)',
        value: 119,
        peakWindow: 'Saturday · 16:00',
        topDevice: 'Boiler',
        breakdown: [
          { name: 'Boiler', kwh: 54.5 },
          { name: 'Washing Machine', kwh: 30.0 },
          { name: 'Fridge', kwh: 21.0 },
          { name: 'Gaming PC', kwh: 13.5 },
        ],
      },
    ],
  },
};
