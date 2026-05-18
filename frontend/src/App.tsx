import { CssBaseline, ThemeProvider } from '@mui/material';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { RoleRedirect } from './auth/RoleRedirect';
import { AppLayout } from './components/AppLayout';
import { BalancesPage } from './pages/client/BalancesPage';
import { MyRequestsPage } from './pages/client/MyRequestsPage';
import { NewWithdrawalPage } from './pages/client/NewWithdrawalPage';
import { PendingRequestsPage } from './pages/coordinator/PendingRequestsPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/supervisor/DashboardPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { TruckQueuePage } from './pages/weigher/TruckQueuePage';
import { theme } from './theme/theme';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route index element={<RoleRedirect />} />

                <Route element={<ProtectedRoute allowedRoles={['CLIENT']} />}>
                  <Route path="client/balances" element={<BalancesPage />} />
                  <Route
                    path="client/withdrawals/new"
                    element={<NewWithdrawalPage />}
                  />
                  <Route
                    path="client/withdrawals"
                    element={<MyRequestsPage />}
                  />
                </Route>

                <Route
                  element={<ProtectedRoute allowedRoles={['COORDINATOR']} />}
                >
                  <Route
                    path="coordinator/requests"
                    element={<PendingRequestsPage />}
                  />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['WEIGHER']} />}>
                  <Route path="weigher/trucks" element={<TruckQueuePage />} />
                </Route>

                <Route
                  element={<ProtectedRoute allowedRoles={['SUPERVISOR']} />}
                >
                  <Route
                    path="supervisor/dashboard"
                    element={<DashboardPage />}
                  />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
