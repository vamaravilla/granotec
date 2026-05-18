import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useCallback, useEffect, useState } from 'react';
import { dispatchApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import type { TruckQueueItem } from '../../types';

const REFRESH_MS = 30_000;

export function TruckQueuePage() {
  const [queue, setQueue] = useState<TruckQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(() => {
    dispatchApi
      .getTrucks()
      .then((res) => setQueue(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, REFRESH_MS);
    return () => clearInterval(interval);
  }, [load]);

  const handleAuthorize = async (scaleEventId: number) => {
    setActionLoading(true);
    setError('');
    try {
      await dispatchApi.authorize(scaleEventId);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (rejectId === null) return;
    setActionLoading(true);
    try {
      await dispatchApi.reject(rejectId, rejectionReason);
      setRejectId(null);
      setRejectionReason('');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !queue.length) {
    return <CircularProgress />;
  }

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          Cola de camiones
        </Typography>
        <Chip label="Auto-actualizar 30s" size="small" />
        <Button startIcon={<RefreshIcon />} onClick={load} variant="outlined">
          Actualizar
        </Button>
      </Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {queue.map((order) => (
        <Card key={order.dispatchOrderId} sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Orden #{order.dispatchOrderId} —{' '}
              {order.client?.companyName ?? 'Cliente'} /{' '}
              {order.product?.name ?? 'Producto'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Autorizado: {order.authorizedQtyMt} MT · Despachado:{' '}
              {order.dispatchedSoFar.toFixed(3)} MT · Restante:{' '}
              {order.remainingAuthorized.toFixed(3)} MT
            </Typography>
            {!order.trucks.length && (
              <Typography color="text.secondary">No hay camiones esperando</Typography>
            )}
            {order.trucks.map((truck) => (
              <Box
                key={truck.scaleEventId}
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 2,
                  py: 1,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography sx={{ minWidth: 100 }}>
                  <strong>{truck.truckPlate}</strong>
                </Typography>
                <Typography variant="body2">
                  Neto: {truck.netWeightMt} MT
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  disabled={actionLoading}
                  onClick={() => handleAuthorize(truck.scaleEventId)}
                >
                  Autorizar
                </Button>
                <Button
                  size="small"
                  color="error"
                  disabled={actionLoading}
                  onClick={() => setRejectId(truck.scaleEventId)}
                >
                  Rechazar
                </Button>
              </Box>
            ))}
          </CardContent>
        </Card>
      ))}

      {!queue.length && !loading && (
        <Alert severity="info"> No hay órdenes de envío activas con camiones pendientes.</Alert>
      )}

      <Dialog open={rejectId !== null} onClose={() => setRejectId(null)}>
        <DialogTitle>Rechazar salida de camión</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Motivo de rechazo"
            margin="normal"
            multiline
            rows={2}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectId(null)}>Cancelar</Button>
          <Button
            color="error"
            variant="contained"
            disabled={rejectionReason.length < 3 || actionLoading}
            onClick={handleReject}
          >
            Rechazar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
