import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  BASE_DAILY_CONSUMPTION_KWH,
  INITIAL_DEVICES,
  INITIAL_LIMITS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ROOMS,
  INITIAL_TARIFF,
} from '../data/mockData';
import type {
  AppRoute,
  Device,
  DeviceIconId,
  DeviceSortMode,
  GraphPeriod,
  LimitsConfig,
  NotificationItem,
  SensorConnectionState,
  SensorSetupStep,
} from '../types/energy';

interface SensorWizardState {
  isOpen: boolean;
  isMinimized: boolean;
  step: SensorSetupStep;
  connectedCount: number;
  lastConnectedDeviceId: string | null;
}

interface AddDeviceInput {
  name: string;
  powerKwh: number;
  room: string | null;
  notifMessage: string | null;
  icon?: DeviceIconId;
  dailyLimitKwh?: number | null;
  monthlyLimitEur?: number | null;
}

interface UpdateDevicePatch {
  name?: string;
  powerKwh?: number;
  icon?: DeviceIconId;
  room?: string | null;
  notifMessage?: string | null;
  dailyLimitKwh?: number | null;
  monthlyLimitEur?: number | null;
}

interface EnergyContextValue {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  sidebarExpanded: boolean;
  toggleSidebar: () => void;
  setSidebarExpanded: (expanded: boolean) => void;

  username: string;
  setUsername: (name: string) => void;

  devices: Device[];
  rooms: string[];
  sortMode: DeviceSortMode;
  setSortMode: (mode: DeviceSortMode) => void;
  graphPeriod: GraphPeriod;
  setGraphPeriod: (period: GraphPeriod) => void;

  limits: LimitsConfig;
  updateLimits: (next: { dailyKwh: number; monthlyKwh: number; monthlyEur?: number | null }) => void;
  setMonthlyEuroLimit: (monthlyEur: number) => void;

  tariff: number;
  setTariff: (next: number) => void;

  notifications: NotificationItem[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  toggleNotificationRead: (id: string) => void;
  resolveNotification: (id: string) => void;
  pushNotification: (message: string, severity?: NotificationItem['severity']) => void;
  openDevicesSortedByConsumption: () => void;

  toggleDevice: (id: string) => void;
  dismissDeviceNotif: (id: string) => void;
  addDevice: (input: AddDeviceInput) => void;
  updateDevice: (id: string, patch: UpdateDevicePatch) => void;
  deleteDevice: (id: string) => void;
  assignDeviceToRoom: (deviceId: string, room: string) => void;

  addRoom: (name: string) => { ok: boolean; error?: string };
  deleteRoom: (name: string) => void;

  activeLoadKwh: number;
  todayConsumptionKwh: number;
  todayEstimatedCost: number;
  activeDevicesCount: number;
  dailyLimitPercent: number;
  isOverDailyLimit: boolean;
  projectedMonthlyCost: number;

  sensorWizard: SensorWizardState;
  openSensorWizard: (initialStep?: SensorSetupStep) => void;
  setSensorWizardStep: (step: SensorSetupStep) => void;
  minimizeSensorWizard: () => void;
  resumeSensorWizard: () => void;
  closeSensorWizard: () => void;
  completeSensorConnection: () => void;

  isUninitialized: boolean;
  sensorConnection: SensorConnectionState;
  prepareScenarioPP01: () => void;
  prepareScenarioPP02: () => void;
  prepareScenarioPP03: () => void;
  prepareScenarioPP05: () => void;
  prepareScenarioPP05Alt: () => void;
  simulateSensorOffline: (mode: 'card' | 'modal') => void;
  closeLostConnectionModal: () => void;
  retrySensorConnection: (options?: { returnToDashboard?: boolean }) => void;
  clearChartGap: () => void;
  resetProblemSimulation: () => void;
  simulateDailyLimitExceeded: () => void;

  statusBanner: string | null;
  showStatusBanner: (msg: string) => void;
  clearStatusBanner: () => void;
}

const EnergyContext = createContext<EnergyContextValue | null>(null);

function makeInitials(name: string): string {
  const cleaned = name.trim().replace(/[^a-zA-Z0-9]/g, '');
  if (cleaned.length >= 2) return cleaned.slice(0, 2).toUpperCase();
  return (cleaned || 'DV').toUpperCase();
}

function formatClockTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function EnergyProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<AppRoute>('dashboard');
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(true);
  const [username, setUsernameState] = useState<string>('Alex');

  const [devices, setDevices] = useState<Device[]>(INITIAL_DEVICES);
  const [rooms, setRooms] = useState<string[]>(INITIAL_ROOMS);
  const [sortMode, setSortMode] = useState<DeviceSortMode>('room');
  const [graphPeriod, setGraphPeriod] = useState<GraphPeriod>('week');
  const [limits, setLimits] = useState<LimitsConfig>(INITIAL_LIMITS);
  const [tariff, setTariffState] = useState<number>(INITIAL_TARIFF);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const [sensorWizard, setSensorWizard] = useState<SensorWizardState>({
    isOpen: false,
    isMinimized: false,
    step: 'welcome',
    connectedCount: 0,
    lastConnectedDeviceId: null,
  });

  const [sensorConnection, setSensorConnection] = useState<SensorConnectionState>({
    status: 'online',
    offlineSince: null,
    lastValueKwh: null,
    altModalOpen: false,
    chartGap: null,
  });

  const [isUninitialized, setIsUninitialized] = useState<boolean>(false);

  const reconnectTimerRef = useRef<number | null>(null);

  const showStatusBanner = useCallback((msg: string) => {
    setStatusBanner(msg);
  }, []);

  const clearStatusBanner = useCallback(() => {
    setStatusBanner(null);
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarExpanded((prev) => !prev);
  }, []);

  const pushNotification = useCallback(
    (message: string, severity: NotificationItem['severity'] = 'info') => {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          message,
          timestamp: 'Just now',
          read: false,
          severity,
        },
        ...prev,
      ]);
    },
    []
  );

  const setUsername = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setUsernameState(trimmed);
      showStatusBanner(`Profile updated to "${trimmed}".`);
    },
    [showStatusBanner]
  );

  const toggleDevice = useCallback((id: string) => {
    setDevices((prev) =>
      prev.map((dev) => (dev.id === id ? { ...dev, isOn: !dev.isOn } : dev))
    );
  }, []);

  const dismissDeviceNotif = useCallback((id: string) => {
    setDevices((prev) =>
      prev.map((dev) => (dev.id === id ? { ...dev, notifMessage: null } : dev))
    );
  }, []);

  const addDevice = useCallback(
    (input: AddDeviceInput) => {
      const newDevice: Device = {
        id: `dev-${Date.now()}`,
        name: input.name.trim(),
        initials: makeInitials(input.name),
        icon: input.icon ?? 'plug',
        powerKwh: Number(input.powerKwh.toFixed(1)),
        room: input.room,
        isOn: true,
        notifMessage: input.notifMessage?.trim() ? input.notifMessage.trim() : null,
        dailyLimitKwh: input.dailyLimitKwh ?? null,
        monthlyLimitEur: input.monthlyLimitEur ?? null,
      };
      setDevices((prev) => [...prev, newDevice]);
      pushNotification(`New device "${newDevice.name}" (${newDevice.powerKwh.toFixed(1)} kWh) added`, 'info');
      showStatusBanner(`Device "${newDevice.name}" added.`);
    },
    [pushNotification, showStatusBanner]
  );

  const updateDevice = useCallback(
    (id: string, patch: UpdateDevicePatch) => {
      let updatedName = '';
      setDevices((prev) =>
        prev.map((dev) => {
          if (dev.id !== id) return dev;
          const nextName = patch.name?.trim() ? patch.name.trim() : dev.name;
          updatedName = nextName;
          return {
            ...dev,
            name: nextName,
            initials: makeInitials(nextName),
            powerKwh:
              patch.powerKwh !== undefined ? Number(patch.powerKwh.toFixed(1)) : dev.powerKwh,
            icon: patch.icon ?? dev.icon,
            room: patch.room !== undefined ? patch.room : dev.room,
            notifMessage:
              patch.notifMessage !== undefined ? patch.notifMessage : dev.notifMessage,
            dailyLimitKwh:
              patch.dailyLimitKwh !== undefined ? patch.dailyLimitKwh : dev.dailyLimitKwh,
            monthlyLimitEur:
              patch.monthlyLimitEur !== undefined ? patch.monthlyLimitEur : dev.monthlyLimitEur,
          };
        })
      );
      if (updatedName) {
        showStatusBanner(`Saved changes for "${updatedName}".`);
      }
    },
    [showStatusBanner]
  );

  const deleteDevice = useCallback(
    (id: string) => {
      let removedName = '';
      setDevices((prev) => {
        const target = prev.find((d) => d.id === id);
        removedName = target?.name ?? '';
        return prev.filter((d) => d.id !== id);
      });
      if (removedName) {
        pushNotification(`Device "${removedName}" removed`, 'info');
        showStatusBanner(`Device "${removedName}" deleted.`);
      }
    },
    [pushNotification, showStatusBanner]
  );

  const assignDeviceToRoom = useCallback(
    (deviceId: string, room: string) => {
      let movedName = '';
      setDevices((prev) =>
        prev.map((dev) => {
          if (dev.id === deviceId) {
            movedName = dev.name;
            return { ...dev, room };
          }
          return dev;
        })
      );
      if (movedName) {
        showStatusBanner(`Moved "${movedName}" to ${room}.`);
      }
    },
    [showStatusBanner]
  );

  const addRoom = useCallback(
    (rawName: string): { ok: boolean; error?: string } => {
      const name = rawName.trim();
      if (!name) {
        return { ok: false, error: 'Please enter a room name.' };
      }
      if (name.toLowerCase() === 'unassigned') {
        return { ok: false, error: '"Unassigned" is reserved for devices without a room.' };
      }
      const duplicate = rooms.some((r) => r.toLowerCase() === name.toLowerCase());
      if (duplicate) {
        return { ok: false, error: `Room "${name}" already exists.` };
      }
      setRooms((prev) => [...prev, name]);
      showStatusBanner(`Room "${name}" created.`);
      return { ok: true };
    },
    [rooms, showStatusBanner]
  );

  const deleteRoom = useCallback(
    (name: string) => {
      setRooms((prev) => prev.filter((r) => r !== name));
      setDevices((prev) =>
        prev.map((dev) => (dev.room === name ? { ...dev, room: null } : dev))
      );
      pushNotification(`Room "${name}" removed. Assigned sensors moved to Unassigned.`, 'info');
      showStatusBanner(`Room "${name}" deleted. Devices moved to Unassigned.`);
    },
    [pushNotification, showStatusBanner]
  );

  const updateLimits = useCallback(
    (next: { dailyKwh: number; monthlyKwh: number; monthlyEur?: number | null }) => {
      const eur =
        next.monthlyEur !== undefined
          ? next.monthlyEur
          : Number((next.monthlyKwh * tariff).toFixed(2));
      setLimits({
        dailyKwh: next.dailyKwh,
        monthlyKwh: next.monthlyKwh,
        monthlyEur: eur,
        isSet: true,
      });
      pushNotification(
        `Limits updated: ${next.dailyKwh.toFixed(1)} kWh/day, ${next.monthlyKwh} kWh/month`,
        'info'
      );
      showStatusBanner(
        `Limits saved (${next.dailyKwh.toFixed(1)} kWh/day · ${next.monthlyKwh} kWh/month${
          eur !== null ? ` · €${eur.toFixed(2)}/mo` : ''
        }).`
      );
    },
    [tariff, pushNotification, showStatusBanner]
  );

  const setMonthlyEuroLimit = useCallback(
    (monthlyEur: number) => {
      const safeTariff = tariff > 0 ? tariff : INITIAL_TARIFF;
      const monthlyKwh = Math.max(1, Math.round(monthlyEur / safeTariff));
      const dailyKwh = Math.max(0.5, Number((monthlyKwh / 30).toFixed(1)));
      setLimits({
        dailyKwh,
        monthlyKwh,
        monthlyEur: Number(monthlyEur.toFixed(2)),
        isSet: true,
      });
      pushNotification(
        `Monthly budget set: €${monthlyEur.toFixed(2)} (≈ ${monthlyKwh} kWh/month)`,
        'info'
      );
      showStatusBanner(
        `Limit saved: €${monthlyEur.toFixed(2)}/mo (≈ ${monthlyKwh} kWh/mo · ${dailyKwh.toFixed(
          1
        )} kWh/day).`
      );
    },
    [tariff, pushNotification, showStatusBanner]
  );

  const setTariff = useCallback((next: number) => {
    if (!Number.isNaN(next) && next >= 0 && next <= 10) {
      setTariffState(next);
    }
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showStatusBanner('All notifications marked as read.');
  }, [showStatusBanner]);

  const toggleNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  }, []);

  const resolveNotification = useCallback(
    (id: string) => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      showStatusBanner('Alert marked as resolved and removed from notifications.');
    },
    [showStatusBanner]
  );

  const openDevicesSortedByConsumption = useCallback(() => {
    setSortMode('cons_desc');
    setRoute('devices');
  }, []);

  const openSensorWizard = useCallback((initialStep: SensorSetupStep = 'welcome') => {
    setSensorWizard((prev) => ({
      ...prev,
      isOpen: true,
      isMinimized: false,
      step: initialStep,
    }));
  }, []);

  const setSensorWizardStep = useCallback((step: SensorSetupStep) => {
    setSensorWizard((prev) => ({ ...prev, step }));
  }, []);

  const minimizeSensorWizard = useCallback(() => {
    setSensorWizard((prev) => ({ ...prev, isOpen: false, isMinimized: true }));
  }, []);

  const resumeSensorWizard = useCallback(() => {
    setSensorWizard((prev) => ({ ...prev, isOpen: true, isMinimized: false }));
  }, []);

  const closeSensorWizard = useCallback(() => {
    setSensorWizard((prev) => ({
      ...prev,
      isOpen: false,
      isMinimized: false,
      step: 'welcome',
    }));
  }, []);

  const sensorCounterRef = useRef(0);

  const completeSensorConnection = useCallback(() => {
    sensorCounterRef.current += 1;
    const nextCount = sensorCounterRef.current;
    const sensorName = `Smart Sensor #${nextCount}`;
    const newId = `dev-sensor-${nextCount}-${Date.now()}`;
    const newSensor: Device = {
      id: newId,
      name: sensorName,
      initials: `S${nextCount}`,
      icon: 'plug',
      room: null,
      powerKwh: 0.4,
      isOn: true,
      notifMessage: 'notif area: Newly paired sensor online',
      dailyLimitKwh: null,
      monthlyLimitEur: null,
    };
    setDevices((devs) => [...devs, newSensor]);
    setIsUninitialized(false);
    pushNotification(`${sensorName} connected and streaming live readings`, 'info');
    setSensorWizard((prev) => ({
      ...prev,
      step: 'connected',
      connectedCount: nextCount,
      lastConnectedDeviceId: newId,
    }));
  }, [pushNotification]);

  const activeLoadKwh = useMemo(
    () => (isUninitialized ? 0 : devices.reduce((sum, d) => (d.isOn ? sum + d.powerKwh : sum), 0)),
    [devices, isUninitialized]
  );

  const todayConsumptionKwh = useMemo(
    () => (isUninitialized ? 0 : Number((BASE_DAILY_CONSUMPTION_KWH + activeLoadKwh).toFixed(1))),
    [activeLoadKwh, isUninitialized]
  );

  const todayEstimatedCost = useMemo(
    () => Number((todayConsumptionKwh * tariff).toFixed(2)),
    [todayConsumptionKwh, tariff]
  );

  const activeDevicesCount = useMemo(
    () => (isUninitialized ? 0 : devices.filter((d) => d.isOn).length),
    [devices, isUninitialized]
  );

  const dailyLimitPercent = useMemo(() => {
    if (!limits.isSet || limits.dailyKwh <= 0) return 0;
    return Math.round((todayConsumptionKwh / limits.dailyKwh) * 100);
  }, [todayConsumptionKwh, limits.dailyKwh, limits.isSet]);

  const isOverDailyLimit = limits.isSet && dailyLimitPercent > 100;

  const projectedMonthlyCost = useMemo(
    () => Number((activeLoadKwh * 30 * tariff).toFixed(2)),
    [activeLoadKwh, tariff]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const resetOnlineState = useCallback(() => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    setSensorConnection({
      status: 'online',
      offlineSince: null,
      lastValueKwh: null,
      altModalOpen: false,
      chartGap: null,
    });
    setIsUninitialized(false);
    closeSensorWizard();
  }, [closeSensorWizard]);

  const prepareScenarioPP01 = useCallback(() => {
    resetOnlineState();
    setLimits(INITIAL_LIMITS);
    setSortMode('default');
    setSidebarExpanded(false);
    setRoute('dashboard');
    showStatusBanner('PP01 ready: sidebar collapsed to icons — expand menu and open Devices.');
  }, [resetOnlineState, showStatusBanner]);

  const prepareScenarioPP02 = useCallback(() => {
    resetOnlineState();
    setLimits(INITIAL_LIMITS);
    setIsUninitialized(true);
    setRoute('dashboard');
    clearStatusBanner();
    openSensorWizard('welcome');
  }, [resetOnlineState, clearStatusBanner, openSensorWizard]);

  const prepareScenarioPP03 = useCallback(() => {
    resetOnlineState();
    setLimits(INITIAL_LIMITS);
    const eventTime = formatClockTime(new Date());
    const topDevice =
      [...devices].filter((d) => d.isOn).sort((a, b) => b.powerKwh - a.powerKwh)[0] ??
      devices[0];
    const peak = Math.max(6.0, Number(activeLoadKwh.toFixed(1)));
    const spikeNotif: NotificationItem = {
      id: 'notif-pp03-spike',
      message: 'Unusually high consumption detected',
      timestamp: `Today, ${eventTime}`,
      read: false,
      severity: 'warning',
      detail: {
        peakKwh: peak,
        probableSource: topDevice
          ? `${topDevice.name} (${topDevice.powerKwh.toFixed(1)} kWh)`
          : 'Boiler (3.0 kWh)',
        eventTime,
        resolvable: true,
      },
    };
    setNotifications((prev) => [spikeNotif, ...prev.filter((n) => n.id !== 'notif-pp03-spike')]);
    setRoute('dashboard');
    showStatusBanner(
      'PP03 ready: click "Unusually high consumption detected" in Recent Alerts (or Notifications) to inspect details.'
    );
  }, [resetOnlineState, devices, activeLoadKwh, showStatusBanner]);

  const prepareScenarioPP05 = useCallback(() => {
    resetOnlineState();
    setLimits({
      dailyKwh: INITIAL_LIMITS.dailyKwh,
      monthlyKwh: INITIAL_LIMITS.monthlyKwh,
      monthlyEur: null,
      isSet: false,
    });
    clearStatusBanner();
    setRoute('limits');
  }, [resetOnlineState, clearStatusBanner]);

  const prepareScenarioPP05Alt = useCallback(() => {
    resetOnlineState();
    setLimits({
      dailyKwh: INITIAL_LIMITS.dailyKwh,
      monthlyKwh: INITIAL_LIMITS.monthlyKwh,
      monthlyEur: null,
      isSet: false,
    });
    clearStatusBanner();
    setRoute('money');
  }, [resetOnlineState, clearStatusBanner]);

  const simulateSensorOffline = useCallback(
    (mode: 'card' | 'modal') => {
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      setIsUninitialized(false);
      closeSensorWizard();
      const sinceDate = new Date(Date.now() - 15 * 60 * 1000);
      const offlineSince = formatClockTime(sinceDate);
      setSensorConnection({
        status: 'offline',
        offlineSince,
        lastValueKwh: todayConsumptionKwh,
        altModalOpen: mode === 'modal',
        chartGap: null,
      });
      pushNotification(`Sensor lost connection since ${offlineSince}`, 'error');
      clearStatusBanner();
      setRoute('dashboard');
    },
    [todayConsumptionKwh, pushNotification, clearStatusBanner, closeSensorWizard]
  );

  const closeLostConnectionModal = useCallback(() => {
    setSensorConnection((prev) => ({ ...prev, altModalOpen: false }));
  }, []);

  const retrySensorConnection = useCallback(
    (options?: { returnToDashboard?: boolean }) => {
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      const fromTime =
        sensorConnection.offlineSince ?? formatClockTime(new Date(Date.now() - 15 * 60 * 1000));

      setSensorConnection((prev) => ({
        ...prev,
        status: 'reconnecting',
      }));

      reconnectTimerRef.current = window.setTimeout(() => {
        reconnectTimerRef.current = null;
        const toTime = formatClockTime(new Date());
        setSensorConnection({
          status: 'online',
          offlineSince: null,
          lastValueKwh: null,
          altModalOpen: false,
          chartGap: {
            fromTime,
            toTime,
            dayLabel: 'Sun',
          },
        });
        pushNotification(
          `Connection restored — data gap (${fromTime}–${toTime}) marked in chart`,
          'info'
        );
        showStatusBanner(
          `Connection restored! Data gap (${fromTime}–${toTime}) is marked in the chart.`
        );
        if (options?.returnToDashboard) {
          setRoute('dashboard');
        }
      }, 1450);
    },
    [sensorConnection.offlineSince, pushNotification, showStatusBanner]
  );

  const clearChartGap = useCallback(() => {
    setSensorConnection((prev) => ({ ...prev, chartGap: null }));
  }, []);

  const resetProblemSimulation = useCallback(() => {
    resetOnlineState();
    setLimits(INITIAL_LIMITS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSidebarExpanded(true);
    showStatusBanner('All simulated scenario environments have been reset.');
  }, [resetOnlineState, showStatusBanner]);

  const simulateDailyLimitExceeded = useCallback(() => {
    resetOnlineState();
    const threshold = Math.max(1, Number((todayConsumptionKwh - 2.5).toFixed(1)));
    setLimits((prev) => ({ ...prev, dailyKwh: threshold, isSet: true }));
    pushNotification(
      `Daily limit exceeded: ${todayConsumptionKwh.toFixed(1)} kWh > ${threshold.toFixed(1)} kWh`,
      'warning'
    );
    showStatusBanner(
      `Simulated daily limit threshold (${threshold.toFixed(1)} kWh) — consumption warning active.`
    );
    setRoute('dashboard');
  }, [resetOnlineState, todayConsumptionKwh, pushNotification, showStatusBanner]);

  const value: EnergyContextValue = {
    route,
    setRoute,
    sidebarExpanded,
    toggleSidebar,
    setSidebarExpanded,
    username,
    setUsername,
    devices,
    rooms,
    sortMode,
    setSortMode,
    graphPeriod,
    setGraphPeriod,
    limits,
    updateLimits,
    setMonthlyEuroLimit,
    tariff,
    setTariff,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    toggleNotificationRead,
    resolveNotification,
    pushNotification,
    openDevicesSortedByConsumption,
    toggleDevice,
    dismissDeviceNotif,
    addDevice,
    updateDevice,
    deleteDevice,
    assignDeviceToRoom,
    addRoom,
    deleteRoom,
    activeLoadKwh,
    todayConsumptionKwh,
    todayEstimatedCost,
    activeDevicesCount,
    dailyLimitPercent,
    isOverDailyLimit,
    projectedMonthlyCost,
    sensorWizard,
    openSensorWizard,
    setSensorWizardStep,
    minimizeSensorWizard,
    resumeSensorWizard,
    closeSensorWizard,
    completeSensorConnection,
    isUninitialized,
    sensorConnection,
    prepareScenarioPP01,
    prepareScenarioPP02,
    prepareScenarioPP03,
    prepareScenarioPP05,
    prepareScenarioPP05Alt,
    simulateSensorOffline,
    closeLostConnectionModal,
    retrySensorConnection,
    clearChartGap,
    resetProblemSimulation,
    simulateDailyLimitExceeded,
    statusBanner,
    showStatusBanner,
    clearStatusBanner,
  };

  return <EnergyContext.Provider value={value}>{children}</EnergyContext.Provider>;
}

export function useEnergy(): EnergyContextValue {
  const ctx = useContext(EnergyContext);
  if (!ctx) {
    throw new Error('useEnergy must be used within an EnergyProvider');
  }
  return ctx;
}
