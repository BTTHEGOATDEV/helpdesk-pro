import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import DataStatusBanner from '../components/layout/DataStatusBanner.jsx';
import Sidebar from '../components/layout/Sidebar.jsx';
import TopBar from '../components/layout/TopBar.jsx';
import { useHelpdeskData } from '../context/HelpdeskDataProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';

function getPageTitle(pathname) {
  if (pathname.startsWith('/tickets/new')) return 'New ticket';
  if (pathname.startsWith('/tickets')) return 'Tickets';
  if (pathname.startsWith('/customers')) return 'Customers';
  if (pathname.startsWith('/reports')) return 'Reports';
  if (pathname.startsWith('/settings')) return 'Settings';
  if (pathname === '/' || pathname.startsWith('/dashboard')) return 'Dashboard';
  return 'Page not found';
}

export default function AppShell() {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const mobileNavRef = useRef(null);
  const location = useLocation();
  const notify = useToast();
  const {
    status,
    message,
    data,
    updatePreferences,
    restoreSampleData,
  } = useHelpdeskData();
  const persona = data?.preferences.demoRole ?? 'Supervisor';

  useEffect(() => {
    const dialog = mobileNavRef.current;
    if (!dialog) return;

    if (isMobileNavOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isMobileNavOpen && dialog.open) {
      dialog.close();
    }
  }, [isMobileNavOpen]);

  useEffect(() => {
    setIsMobileNavOpen(false);
  }, [location.pathname]);

  const closeMobileNav = () => setIsMobileNavOpen(false);
  const handleRestoreSamples = () => {
    if (
      window.confirm(
        'Replace the saved HelpDesk Pro data with the original sample data?',
      )
    ) {
      const result = restoreSampleData();
      if (result.status === 'invalid') {
        notify(result.message ?? 'Sample data could not be restored.', 'error');
      } else {
        notify('Sample HelpDesk Pro data restored.', 'success');
      }
    }
  };
  const handlePersonaChange = (nextPersona) => {
    const result = updatePreferences({ demoRole: nextPersona });
    if (!result.ok) {
      notify(result.error ?? 'The demo persona could not be changed.', 'error');
    } else if (result.message) {
      notify('Persona changed for this session only.', 'warning');
    }
  };

  return (
    <div className="min-h-screen bg-warm-50 text-ink-950">
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <TopBar
            pageTitle={getPageTitle(location.pathname)}
            persona={persona}
            onPersonaChange={handlePersonaChange}
            onMenuOpen={() => setIsMobileNavOpen(true)}
            canCreateTickets={persona !== 'Read-only Manager'}
          />
          <main id="main-content" className="min-w-0">
            <DataStatusBanner
              status={status}
              message={message}
              onRestoreSamples={handleRestoreSamples}
            />
            <Outlet />
          </main>
        </div>
      </div>

      <dialog
        ref={mobileNavRef}
        id="mobile-navigation"
        aria-label="Mobile navigation"
        onCancel={(event) => {
          event.preventDefault();
          closeMobileNav();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            closeMobileNav();
          }
        }}
        onClose={() => setIsMobileNavOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMobileNav();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(20rem,88vw)] max-w-none border-0 bg-transparent p-0 text-left backdrop:bg-ink-950/55 md:hidden"
      >
        <Sidebar mobile onNavigate={closeMobileNav} />
      </dialog>
    </div>
  );
}
