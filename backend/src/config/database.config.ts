import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import {
  AuditLog,
  Client,
  DispatchOrder,
  Facility,
  InventoryBalance,
  InventoryEntry,
  Product,
  ScaleEvent,
  TruckDeparture,
  User,
  WithdrawalRequest,
} from '../entities';

export const getDatabaseConfig = (): TypeOrmModuleOptions => ({
  type: 'mssql',
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: parseInt(process.env.DATABASE_PORT ?? '1433', 10),
  username: process.env.DATABASE_USER ?? 'sa',
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME ?? 'granotec',
  entities: [
    User,
    Client,
    Product,
    Facility,
    InventoryEntry,
    InventoryBalance,
    WithdrawalRequest,
    DispatchOrder,
    ScaleEvent,
    TruckDeparture,
    AuditLog,
  ],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  options: {
    encrypt: process.env.DATABASE_ENCRYPT === 'true',
    trustServerCertificate:
      process.env.DATABASE_TRUST_SERVER_CERTIFICATE !== 'false',
  },
});
