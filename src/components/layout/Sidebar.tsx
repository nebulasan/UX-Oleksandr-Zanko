import { Bell, HelpCircle, Home, PlusCircle, TrendingUp } from 'lucide-react';
import devicePlugIcon from '../../assets/device-plug.svg';
import notificationBadgeBg from '../../assets/notification-badge.svg';
import { useEnergy } from '../../context/EnergyContext';
import type { AppRoute } from '../../types/energy';

interface NavEntry {
  id: AppRoute;
  label: string;
  matchRoutes?: AppRoute[];
}

const TOP_NAV_ITEMS: NavEntry[] = [
  { id: 'dashboard', label: 'Main Menu' },
  { id: 'devices', label: 'Devices', matchRoutes: ['devices', 'rooms'] },
  { id: 'graphs', label: 'Graphs' },
  { id: 'new-device', label: 'New device' },
  { id: 'limits', label: 'Limits settings' },
  { id: 'money', label: 'Money' },
  { id: 'help', label: 'Help' },
];

export function Sidebar() {
  const { route, setRoute, sidebarExpanded, setSidebarExpanded, unreadCount } = useEnergy();

  const handleNavigate = (target: AppRoute) => {
    setRoute(target);
    if (window.innerWidth <= 768) {
      setSidebarExpanded(false);
    }
  };

  const renderIcon = (id: AppRoute) => {
    switch (id) {
      case 'dashboard':
        return <Home size={20} strokeWidth={1.8} aria-hidden="true" />;
      case 'devices':
        return <img src={devicePlugIcon} alt="" width={20} height={20} aria-hidden="true" />;
      case 'graphs':
        return <TrendingUp size={20} strokeWidth={1.8} aria-hidden="true" />;
      case 'new-device':
        return <PlusCircle size={20} strokeWidth={1.8} aria-hidden="true" />;
      case 'limits':
        return (
          <span className="app-sidebar__glyph-lim" aria-hidden="true">
            Lim↑
          </span>
        );
      case 'money':
        return (
          <span className="app-sidebar__glyph-euro" aria-hidden="true">
            €
          </span>
        );
      case 'help':
        return <HelpCircle size={20} strokeWidth={1.8} aria-hidden="true" />;
      default:
        return null;
    }
  };

  return (
    <>
      <div
        className={`app-sidebar-backdrop ${
          sidebarExpanded ? 'app-sidebar-backdrop--visible' : ''
        }`}
        aria-hidden="true"
        onClick={() => setSidebarExpanded(false)}
      />
      <nav
        id="primary-navigation"
        aria-label="Primary navigation"
        className={`app-sidebar ${sidebarExpanded ? 'app-sidebar--expanded' : ''}`}
      >
        <ul className="app-sidebar__list">
          {TOP_NAV_ITEMS.map((item) => {
            const isActive = item.matchRoutes
              ? item.matchRoutes.includes(route)
              : route === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className="app-sidebar__item-btn"
                  aria-current={isActive ? 'page' : undefined}
                  title={!sidebarExpanded ? item.label : undefined}
                  aria-label={!sidebarExpanded ? item.label : undefined}
                  onClick={() => handleNavigate(item.id)}
                >
                  <span className="app-sidebar__icon">{renderIcon(item.id)}</span>
                  <span
                    className="app-sidebar__label"
                    aria-hidden={!sidebarExpanded}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="app-sidebar__bottom">
          <button
            type="button"
            className="app-sidebar__item-btn"
            aria-current={route === 'notifications' ? 'page' : undefined}
            title={!sidebarExpanded ? `Notifications (${unreadCount} unread)` : undefined}
            aria-label={`Notifications, ${unreadCount} unread`}
            onClick={() => handleNavigate('notifications')}
          >
            <span className="app-sidebar__icon">
              <Bell size={20} strokeWidth={1.8} aria-hidden="true" />
            </span>
            {unreadCount > 0 && (
              <span
                key={unreadCount}
                className="app-sidebar__badge anim-badge-pop"
                aria-hidden="true"
              >
                <img
                  src={notificationBadgeBg}
                  alt=""
                  width={14}
                  height={14}
                  className="app-sidebar__badge-bg"
                />
                <span className="app-sidebar__badge-num">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              </span>
            )}
            <span className="app-sidebar__label" aria-hidden={!sidebarExpanded}>
              Notifications
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
