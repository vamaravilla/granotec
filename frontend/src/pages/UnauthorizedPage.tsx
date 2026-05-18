import { Alert, Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { getRoleHomePath, useAuth } from '../auth/AuthContext';

export function UnauthorizedPage() {
  const { user } = useAuth();
  return (
    <Box>
      <Alert severity="warning" sx={{ mb: 2 }}>
        Tu no tienes permiso para ver esta página.
      </Alert>
      {user && (
        <Button component={RouterLink} to={getRoleHomePath(user.role)} variant="contained">
          Ir a mi página de inicio
        </Button>
      )}
      <Typography variant="body2" sx={{ mt: 2 }}>
        O <Button component={RouterLink} to="/login">iniciar sesión</Button> como un usuario diferente.
      </Typography>
    </Box>
  );
}
