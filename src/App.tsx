import { AppShell } from './components/layout/AppShell';
import { EnergyProvider, useEnergy } from './context/EnergyContext';
import { ThemeProvider } from './context/ThemeContext';
import { AccountPage } from './pages/AccountPage';
import { DashboardPage } from './pages/DashboardPage';
import { DevicesPage } from './pages/DevicesPage';
import { GraphsPage } from './pages/GraphsPage';
import { HelpPage } from './pages/HelpPage';
import { LimitsPage } from './pages/LimitsPage';
import { MoneyPage } from './pages/MoneyPage';
import { NewDevicePage } from './pages/NewDevicePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { RoomsPage } from './pages/RoomsPage';
import { TroubleshootPage } from './pages/TroubleshootPage';

function ActivePage() {
  const { route } = useEnergy();

  const renderPage = () => {
    switch (route) {
      case 'dashboard':
        return <DashboardPage />;
      case 'devices':
        return <DevicesPage />;
      case 'rooms':
        return <RoomsPage />;
      case 'graphs':
        return <GraphsPage />;
      case 'new-device':
        return <NewDevicePage />;
      case 'limits':
        return <LimitsPage />;
      case 'money':
        return <MoneyPage />;
      case 'help':
        return <HelpPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'account':
        return <AccountPage />;
      case 'troubleshoot':
        return <TroubleshootPage />;
    }
  };

  return (
    <div key={route} className="page-transition">
      {renderPage()}
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <EnergyProvider>
        <AppShell>
          <ActivePage />
        </AppShell>
      </EnergyProvider>
    </ThemeProvider>
  );
}

export default App;
