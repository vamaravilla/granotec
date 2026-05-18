export type UserRole = 'CLIENT' | 'COORDINATOR' | 'WEIGHER' | 'SUPERVISOR';

export type WithdrawalStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'IN_DISPATCH'
  | 'COMPLETED'
  | 'REJECTED';

export type DispatchOrderStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  clientId?: number;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface Balance {
  clientId: number;
  productId: number;
  productName?: string;
  totalEntries: number;
  totalDispatched: number;
  balance: number;
  reservedQuantity: number;
  availableBalance: number;
}

export interface Product {
  id: number;
  name: string;
  type: string;
}

export interface Client {
  id: number;
  companyName: string;
  userId?: number;
}

export interface Facility {
  id: number;
  code: string;
  type: string;
}

export interface DispatchOrder {
  id: number;
  withdrawalRequestId: number;
  facilityId: number;
  authorizedQtyMt: number | string;
  validFrom: string;
  validUntil: string;
  status: DispatchOrderStatus;
  facility?: Facility;
}

export interface WithdrawalRequest {
  id: number;
  clientId: number;
  productId: number;
  requestedQtyMt: number | string;
  desiredDate: string;
  status: WithdrawalStatus;
  rejectionReason?: string | null;
  createdAt: string;
  client?: Client;
  product?: Product;
  dispatchOrders?: DispatchOrder[];
}

export interface PendingTruck {
  scaleEventId: number;
  truckPlate: string;
  netWeightMt: number;
  grossWeightKg: number;
  tareWeightKg: number;
  timestamp: string;
}

export interface TruckQueueItem {
  dispatchOrderId: number;
  authorizedQtyMt: number;
  dispatchedSoFar: number;
  remainingAuthorized: number;
  client?: Client;
  product?: Product;
  trucks: PendingTruck[];
}

export interface VolumeItem {
  period: string;
  totalMt: number;
}

export interface TopClient {
  clientId: number;
  companyName: string;
  totalMt: number;
}

export interface DashboardSummary {
  clients: number;
  activeOrders: number;
  dispatchedThisMonth: number;
}
