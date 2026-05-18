import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import { inventoryApi, withdrawalApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import type { Balance } from '../../types';

export function NewWithdrawalPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const productIdParam = searchParams.get('productId');
  const availableParam = searchParams.get('available');

  const [balances, setBalances] = useState<Balance[]>([]);
  const [productId, setProductId] = useState(productIdParam ?? '');
  const [requestedQtyMt, setRequestedQtyMt] = useState('');
  const [desiredDate, setDesiredDate] = useState('');
  const [available, setAvailable] = useState(
    availableParam ? Number(availableParam) : 0,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    inventoryApi.getBalance().then((res) => setBalances(res.data));
  }, []);

  useEffect(() => {
    if (productId) {
      const match = balances.find((b) => String(b.productId) === productId);
      if (match) {
        setAvailable(Number(match.availableBalance));
      }
    }
  }, [productId, balances]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const qty = Number(requestedQtyMt);
    if (qty > available) {
      setError(`La cantidad no puede exceder el saldo disponible (${available} MT)`);
      return;
    }
    setLoading(true);
    try {
      await withdrawalApi.create({
        productId: Number(productId),
        requestedQtyMt: qty,
        desiredDate,
      });
      setSuccess('Solicitud de retiro enviada.');
      setTimeout(() => navigate('/client/withdrawals'), 1200);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Typography variant="h5" gutterBottom>
        Nueva solicitud de retiro
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}
      <Paper sx={{ p: 3, maxWidth: 480 }}>
        <Box component="form" onSubmit={handleSubmit}>
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Producto</InputLabel>
            <Select
              label="Producto"
              value={productId}
              onChange={(e) => setProductId(String(e.target.value))}
            >
              {balances.map((b) => (
                <MenuItem key={b.productId} value={String(b.productId)}>
                  {b.productName} ({Number(b.availableBalance).toFixed(1)} MT available)
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Cantidad solicitada (MT)"
            type="number"
            margin="normal"
            slotProps={{ htmlInput: { min: 0.001, step: 0.001 } }}
            value={requestedQtyMt}
            onChange={(e) => setRequestedQtyMt(e.target.value)}
            helperText={`Disponible: ${available.toLocaleString()} MT`}
            required
          />
          <TextField
            fullWidth
            label="Fecha deseada"
            type="date"
            margin="normal"
            slotProps={{ inputLabel: { shrink: true } }}
            value={desiredDate}
            onChange={(e) => setDesiredDate(e.target.value)}
            required
          />
          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? <CircularProgress size={22} /> : 'Enviar solicitud'}
            </Button>
            <Button component={RouterLink} to="/client/balances">
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </>
  );
}
