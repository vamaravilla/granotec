import LogoutIcon from '@mui/icons-material/Logout';
import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  Toolbar,
  Typography,
} from '@mui/material';
import { Link as RouterLink, Outlet, useNavigate } from 'react-router-dom';
import { getRoleHomePath, useAuth } from '../auth/AuthContext';
import type { UserRole } from '../types';

interface NavItem {
  label: string;
  path: string;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  CLIENT: [
    { label: 'Mis Balances', path: '/client/balances' },
    { label: 'Nueva Solicitud', path: '/client/withdrawals/new' },
    { label: 'Mis Solicitudes', path: '/client/withdrawals' },
  ],
  COORDINATOR: [{ label: 'Solicitudes Pendientes', path: '/coordinator/requests' }],
  WEIGHER: [{ label: 'Cola de Camiones', path: '/weigher/trucks' }],
  SUPERVISOR: [{ label: 'Panel de Control', path: '/supervisor/dashboard' }],
};

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const navItems = NAV_BY_ROLE[user.role] ?? [];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static" elevation={1}>
        <Toolbar>
          <Typography
            variant="h6"
            component={RouterLink}
            to={getRoleHomePath(user.role)}
            sx={{ color: 'inherit', textDecoration: 'none', mr: 3 }}
          >
            GRANOTEC
          </Typography>
          <Box sx={{ flexGrow: 1, display: 'flex', gap: 1 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                color="inherit"
                component={RouterLink}
                to={item.path}
              >
                {item.label}
              </Button>
            ))}
          </Box>
          <Typography variant="body2" sx={{ mr: 2, opacity: 0.9 }}>
            {user.name} · {user.role}
          </Typography>
          <IconButton color="inherit" onClick={handleLogout} title="Cerrar sesión">
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 3, flexGrow: 1 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
