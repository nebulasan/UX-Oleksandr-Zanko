import { Menu, Moon, Sun, User } from 'lucide-react';
import { useEnergy } from '../../context/EnergyContext';
import { useTheme } from '../../context/ThemeContext';
import type { AppRoute } from '../../types/energy';

const PAGE_TITLES: Record<AppRoute, string> = {
  dashboard: 'Main Menu',
  devices: 'Devices',
  rooms: 'Devices / Rooms',
  graphs: 'Graphs',
  'new-device': 'New device',
  limits: 'Limits settings',
  money: 'Money',
  help: 'Help',
  notifications: 'Notifications',
  account: 'Account',
  troubleshoot: 'Sensor troubleshooting',
};

export function TopBar() {
  const { route, setRoute, sidebarExpanded, toggleSidebar, username } = useEnergy();
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <header className="app-topbar">
      <button
        type="button"
        className="app-topbar__menu-btn"
        onClick={toggleSidebar}
        aria-expanded={sidebarExpanded}
        aria-controls="primary-navigation"
        aria-label={sidebarExpanded ? 'Collapse navigation menu' : 'Expand navigation menu'}
      >
        <Menu size={20} strokeWidth={2} aria-hidden="true" />
      </button>

      <div className="app-topbar__title-area">
        <h1 className="app-topbar__title">{PAGE_TITLES[route]}</h1>
      </div>

      <button
        type="button"
        className="app-topbar__theme-btn"
        onClick={toggleTheme}
        aria-pressed={isDark}
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        <span key={resolvedTheme} className="app-topbar__theme-icon" aria-hidden="true">
          {isDark ? <Sun size={18} strokeWidth={1.9} /> : <Moon size={18} strokeWidth={1.9} />}
        </span>
        <span className="app-topbar__theme-label">{isDark ? 'Light' : 'Dark'}</span>
      </button>

      <button
        type="button"
        className="app-topbar__account"
        onClick={() => setRoute('account')}
        aria-current={route === 'account' ? 'page' : undefined}
        aria-label={`Account settings for ${username}`}
      >
        <User size={24} strokeWidth={1.8} aria-hidden="true" />
        <span className="app-topbar__account-text">
          <span className="app-topbar__account-name">{username}</span>
          <span className="app-topbar__account-sub">Účet</span>
        </span>
      </button>
    </header>
  );
}
