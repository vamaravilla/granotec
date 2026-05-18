import {
  Alert,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { withdrawalApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import { StatusChip } from '../../components/StatusChip';
import type { WithdrawalRequest } from '../../types';

function getApprovedQty(request: WithdrawalRequest): string {
  const order = request.dispatchOrders?.[0];
  if (order && request.status !== 'REJECTED' && request.status !== 'PENDING') {
    return String(order.authorizedQtyMt);
  }
  return '—';
}

export function MyRequestsPage() {
  const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    withdrawalApi
      .list()
      .then((res) => setRequests(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CircularProgress />;

  return (
    <>
      <Typography variant="h5" gutterBottom>
        Mis solicitudes de retiro
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Producto</TableCell>
              <TableCell align="right">Solicitado (MT)</TableCell>
              <TableCell align="right">Aprobado (MT)</TableCell>
              <TableCell>Fecha deseada</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Creado</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {requests.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.id}</TableCell>
                <TableCell>{row.product?.name ?? row.productId}</TableCell>
                <TableCell align="right">{row.requestedQtyMt}</TableCell>
                <TableCell align="right">{getApprovedQty(row)}</TableCell>
                <TableCell>{row.desiredDate}</TableCell>
                <TableCell>
                  <StatusChip status={row.status} />
                </TableCell>
                <TableCell>
                  {new Date(row.createdAt).toLocaleDateString()}
                </TableCell>
              </TableRow>
            ))}
            {!requests.length && !error && (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No hay solicitudes aún
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
