import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { HelpdeskDataProvider } from './context/HelpdeskDataProvider.jsx';
import { ToastProvider } from './context/ToastProvider.jsx';
import AppShell from './layouts/AppShell.jsx';

const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));
const CustomersPage = lazy(() => import('./pages/CustomersPage.jsx'));
const CustomerProfilePage = lazy(() => import('./pages/CustomerProfilePage.jsx'));
const ReportsPage = lazy(() => import('./pages/ReportsPage.jsx'));
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'));
const TicketDetailPage = lazy(() => import('./pages/TicketDetailPage.jsx'));
const TicketFormPage = lazy(() => import('./pages/TicketFormPage.jsx'));
const TicketsPage = lazy(() => import('./pages/TicketsPage.jsx'));

export default function App() {
  return (
    <ToastProvider>
      <HelpdeskDataProvider>
        <Routes>
          <Route
            path="/"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen bg-warm-50 px-6 py-12 text-sm text-ink-500">
                    Loading workspace…
                  </div>
                }
              >
                <AppShell />
              </Suspense>
            }
          >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="tickets" element={<TicketsPage />} />
              <Route path="tickets/new" element={<TicketFormPage mode="create" />} />
              <Route
                path="tickets/:ticketId/edit"
                element={<TicketFormPage mode="edit" />}
              />
              <Route path="tickets/:ticketId" element={<TicketDetailPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="customers/:customerId" element={<CustomerProfilePage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </HelpdeskDataProvider>
    </ToastProvider>
  );
}
