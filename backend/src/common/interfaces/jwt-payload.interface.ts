import { UserRole } from '../enums';

export interface JwtPayload {
  sub: number;
  email: string;
  role: UserRole;
  clientId?: number;
}

export interface AuthenticatedUser {
  userId: number;
  email: string;
  role: UserRole;
  clientId?: number;
}
