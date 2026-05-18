import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { facilitiesApi, withdrawalApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import type { Facility, WithdrawalRequest } from '../../types';

export function PendingRequestsPage() {
  const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [clientId, setClientId] = useState('');
  const [productId, setProductId] = useState('');
  const [desiredDate, setDesiredDate] = useState('');

  const [approveTarget, setApproveTarget] = useState<WithdrawalRequest | null>(
    null,
  );
  const [rejectTarget, setRejectTarget] = useState<WithdrawalRequest | null>(
    null,
  );
  const [facilityId, setFacilityId] = useState('');
  const [authorizedQtyMt, setAuthorizedQtyMt] = useState('');
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    const params: { clientId?: number; productId?: number; desiredDate?: string } =
      {};
    if (clientId) params.clientId = Number(clientId);
    if (productId) params.productId = Number(productId);
    if (desiredDate) params.desiredDate = desiredDate;

    Promise.all([
      withdrawalApi.list(params),
      facilitiesApi.list(),
    ])
      .then(([reqRes, facRes]) => {
        setRequests(reqRes.data);
        setFacilities(facRes.data);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [clientId, productId, desiredDate]);

  useEffect(() => {
    load();
  }, [load]);

  const clients = useMemo(() => {
    const map = new Map<number, string>();
    requests.forEach((r) => {
      if (r.client) map.set(r.client.id, r.client.companyName);
    });
    return Array.from(map.entries());
  }, [requests]);

  const products = useMemo(() => {
    const map = new Map<number, string>();
    requests.forEach((r) => {
      if (r.product) map.set(r.product.id, r.product.name);
    });
    return Array.from(map.entries());
  }, [requests]);

  const openApprove = (request: WithdrawalRequest) => {
    setApproveTarget(request);
    setAuthorizedQtyMt(String(request.requestedQtyMt));
    setFacilityId('');
    setValidFrom('');
    setValidUntil('');
  };

  const handleApprove = async () => {
    if (!approveTarget) return;
    setActionLoading(true);
    try {
      await withdrawalApi.approve(approveTarget.id, {
        facilityId: Number(facilityId),
        authorizedQtyMt: Number(authorizedQtyMt),
        validFrom,
        validUntil,
      });
      setApproveTarget(null);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    setActionLoading(true);
    try {
      await withdrawalApi.reject(rejectTarget.id, rejectionReason);
      setRejectTarget(null);
      setRejectionReason('');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <Typography variant="h5" gutterBottom>
        Solicitudes de retiro pendientes
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          <TextField
            select
            label="Cliente"
            size="small"
            sx={{ minWidth: 180 }}
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
          >
            <MenuItem value="">Todos</MenuItem>
            {clients.map(([id, name]) => (
              <MenuItem key={id} value={String(id)}>
                {name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Producto"
            size="small"
            sx={{ minWidth: 160 }}
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
          >
            <MenuItem value="">Todos</MenuItem>
            {products.map(([id, name]) => (
              <MenuItem key={id} value={String(id)}>
                {name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Fecha deseada"
            type="date"
            size="small"
            slotProps={{ inputLabel: { shrink: true } }}
            value={desiredDate}
            onChange={(e) => setDesiredDate(e.target.value)}
          />
          <Button variant="outlined" onClick={load}>
            Aplicar filtros
          </Button>
        </Box>
      </Paper>

      {loading ? (
        <CircularProgress />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Cliente</TableCell>
                <TableCell>Producto</TableCell>
                <TableCell align="right">Cantidad (MT)</TableCell>
                <TableCell>Fecha deseada</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {requests.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.id}</TableCell>
                  <TableCell>
                    {row.client?.companyName ?? row.clientId}
                  </TableCell>
                  <TableCell>{row.product?.name ?? row.productId}</TableCell>
                  <TableCell align="right">{row.requestedQtyMt}</TableCell>
                  <TableCell>{row.desiredDate}</TableCell>
                  <TableCell align="center">
                    <Button
                      size="small"
                      color="success"
                      onClick={() => openApprove(row)}
                      sx={{ mr: 1 }}
                    >
                      Aprobar
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => setRejectTarget(row)}
                    >
                      Rechazar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!requests.length && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No hay solicitudes pendientes
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Aprobar solicitud #{approveTarget?.id}</DialogTitle>
        <DialogContent>
          <TextField
            select
            fullWidth
            label="Instalación de origen"
            margin="normal"
            value={facilityId}
            onChange={(e) => setFacilityId(e.target.value)}
            required
          >
            {facilities.map((f) => (
              <MenuItem key={f.id} value={f.id}>
                {f.code} ({f.type})
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            label="Cantidad autorizada (MT)"
            type="number"
            margin="normal"
            value={authorizedQtyMt}
            onChange={(e) => setAuthorizedQtyMt(e.target.value)}
          />
          <TextField
            fullWidth
            label="Válido desde"
            type="date"
            margin="normal"
            slotProps={{ inputLabel: { shrink: true } }}
            value={validFrom}
            onChange={(e) => setValidFrom(e.target.value)}
          />
          <TextField
            fullWidth
            label="Válido hasta"
            type="date"
            margin="normal"
            slotProps={{ inputLabel: { shrink: true } }}
            value={validUntil}
            onChange={(e) => setValidUntil(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApproveTarget(null)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleApprove}
            disabled={actionLoading || !facilityId}
          >
            Aprobar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Rechazar solicitud #{rejectTarget?.id}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Motivo de rechazo"
            margin="normal"
            multiline
            rows={3}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectTarget(null)}>Cancelar</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleReject}
            disabled={actionLoading || rejectionReason.length < 3}
          >
            Reject
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
