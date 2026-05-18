import {
  Alert,
  Button,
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
import { Link as RouterLink } from 'react-router-dom';
import { inventoryApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import type { Balance } from '../../types';

export function BalancesPage() {
  const [balances, setBalances] = useState<Balance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    inventoryApi
      .getBalance()
      .then((res) => setBalances(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <>
      <Typography variant="h5" gutterBottom>
        Mis Balances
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
              <TableCell>Producto</TableCell>
              <TableCell align="right">Disponible (MT)</TableCell>
              <TableCell align="right">Reservado (MT)</TableCell>
              <TableCell align="right">Saldo Total (MT)</TableCell>
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {balances.map((row) => (
              <TableRow key={row.productId}>
                <TableCell>{row.productName ?? `Product #${row.productId}`}</TableCell>
                <TableCell align="right">
                  {Number(row.availableBalance).toLocaleString(undefined, {
                    maximumFractionDigits: 3,
                  })}
                </TableCell>
                <TableCell align="right">
                  {Number(row.reservedQuantity).toLocaleString()}
                </TableCell>
                <TableCell align="right">
                  {Number(row.balance).toLocaleString()}
                </TableCell>
                <TableCell align="center">
                  <Button
                    size="small"
                    variant="outlined"
                    component={RouterLink}
                    to={`/client/withdrawals/new?productId=${row.productId}&available=${row.availableBalance}`}
                  >
                    Request Withdrawal
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {!balances.length && !error && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No se encontraron balances de inventario
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
