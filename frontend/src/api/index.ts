import { apiClient } from './client';
import type {
  Balance,
  DashboardSummary,
  Facility,
  LoginResponse,
  TopClient,
  TruckQueueItem,
  VolumeItem,
  WithdrawalRequest,
} from '../types';

export const authApi = {
  login: (email: string, password: string, clientId?: number) =>
    apiClient.post<LoginResponse>('/auth/login', { email, password, clientId }),
};

export const inventoryApi = {
  getBalance: () => apiClient.get<Balance[]>('/inventory/balance'),
  getAllBalances: () => apiClient.get<Balance[]>('/inventory/balance/all'),
};

export const withdrawalApi = {
  create: (body: {
    productId: number;
    requestedQtyMt: number;
    desiredDate: string;
  }) => apiClient.post<WithdrawalRequest>('/withdrawals', body),
  list: (params?: {
    clientId?: number;
    productId?: number;
    desiredDate?: string;
  }) => apiClient.get<WithdrawalRequest[]>('/withdrawals', { params }),
  approve: (
    id: number,
    body: {
      facilityId: number;
      authorizedQtyMt: number;
      validFrom: string;
      validUntil: string;
    },
  ) => apiClient.patch<WithdrawalRequest>(`/withdrawals/${id}/approve`, body),
  reject: (id: number, rejectionReason: string) =>
    apiClient.patch<WithdrawalRequest>(`/withdrawals/${id}/reject`, {
      rejectionReason,
    }),
};

export const dispatchApi = {
  getTrucks: () => apiClient.get<TruckQueueItem[]>('/dispatch/trucks'),
  authorize: (scaleEventId: number) =>
    apiClient.patch(`/dispatch/trucks/${scaleEventId}/authorize`),
  reject: (scaleEventId: number, rejectionReason: string) =>
    apiClient.patch(`/dispatch/trucks/${scaleEventId}/reject`, {
      rejectionReason,
    }),
};

export const dashboardApi = {
  getBalances: () => apiClient.get<Balance[]>('/dashboard/balances'),
  getVolume: (period: 'daily' | 'monthly') =>
    apiClient.get<VolumeItem[]>('/dashboard/volume', { params: { period } }),
  getOrders: (status?: string) =>
    apiClient.get('/dashboard/orders', { params: { status } }),
  getTopClients: (month?: string) =>
    apiClient.get<TopClient[]>('/dashboard/top-clients', { params: { month } }),
  getSummary: () => apiClient.get<DashboardSummary>('/dashboard/summary'),
};

export const facilitiesApi = {
  list: () => apiClient.get<Facility[]>('/facilities'),
};
