import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import type {
  Balance,
  DashboardSummary,
  TopClient,
  VolumeItem,
} from '../../types';

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [volume, setVolume] = useState<VolumeItem[]>([]);
  const [topClients, setTopClients] = useState<TopClient[]>([]);
  const [period, setPeriod] = useState<'daily' | 'monthly'>('daily');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const month = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      dashboardApi.getSummary(),
      dashboardApi.getBalances(),
      dashboardApi.getVolume(period),
      dashboardApi.getTopClients(month),
    ])
      .then(([sumRes, balRes, volRes, topRes]) => {
        setSummary(sumRes.data);
        setBalances(balRes.data);
        setVolume(volRes.data);
        setTopClients(topRes.data);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [period, month]);

  if (loading && !summary) {
    return <CircularProgress />;
  }

  return (
    <>
      <Typography variant="h5" gutterBottom>
        Dashboard de supervisor
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                Clientes totales
              </Typography>
              <Typography variant="h4">{summary?.clients ?? 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                Órdenes activas
              </Typography>
              <Typography variant="h4">{summary?.activeOrders ?? 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                Enviado este mes (MT)
              </Typography>
              <Typography variant="h4">
                {(summary?.dispatchedThisMonth ?? 0).toLocaleString(undefined, {
                  maximumFractionDigits: 1,
                })}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Volumen enviado
          </Typography>
          <ToggleButtonGroup
            size="small"
            value={period}
            exclusive
            onChange={(_, v) => v && setPeriod(v)}
          >
            <ToggleButton value="daily">Diario</ToggleButton>
            <ToggleButton value="monthly">Mensual</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={volume}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" tick={{ fontSize: 11 }} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="totalMt" fill="#1b5e20" name="MT" />
          </BarChart>
        </ResponsiveContainer>
      </Paper>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Typography variant="h6" gutterBottom>
            Balance por cliente / producto
          </Typography>
          <TableContainer component={Paper} sx={{ maxHeight: 360 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>ID del cliente</TableCell>
                  <TableCell>Producto</TableCell>
                  <TableCell align="right">Disponible (MT)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {balances.map((b) => (
                  <TableRow key={`${b.clientId}-${b.productId}`}>
                    <TableCell>{b.clientId}</TableCell>
                    <TableCell>{b.productName ?? b.productId}</TableCell>
                    <TableCell align="right">
                      {Number(b.availableBalance).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Typography variant="h6" gutterBottom>
            Clientes principales ({month})
          </Typography>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Cliente</TableCell>
                  <TableCell align="right">Volumen (MT)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topClients.map((c) => (
                  <TableRow key={c.clientId}>
                    <TableCell>{c.companyName}</TableCell>
                    <TableCell align="right">
                      {Number(c.totalMt).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
                {!topClients.length && (
                  <TableRow>
                    <TableCell colSpan={2} align="center">
                      No hay datos para este mes
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      </Grid>
    </>
  );
}
