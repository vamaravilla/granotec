import { FacilityType, ProductType } from '../common/enums';

/** Shared seed constants for seed.sql and SeederService. */
export const SEED_PASSWORD = 'Password123!';

export const SEED_USERS = [
  {
    name: 'Client User',
    email: 'client@granotec.local',
    role: 'CLIENT' as const,
  },
  {
    name: 'Coordinator User',
    email: 'coordinator@granotec.local',
    role: 'COORDINATOR' as const,
  },
  {
    name: 'Weigher User',
    email: 'weigher@granotec.local',
    role: 'WEIGHER' as const,
  },
  {
    name: 'Supervisor User',
    email: 'supervisor@granotec.local',
    role: 'SUPERVISOR' as const,
  },
] as const;

export const SEED_CLIENTS = [
  'Agro Norte S.A.',
  'Cereales del Sur Ltda.',
  'Molinos del Valle S.A.',
] as const;

export const SEED_PRODUCTS = [
  { name: 'Yellow Corn', type: ProductType.CORN },
  { name: 'Soybean', type: ProductType.SOYBEAN },
  { name: 'Malt', type: ProductType.MALT },
  { name: 'White Rice', type: ProductType.RICE },
] as const;

export const SEED_FACILITIES = [
  { code: 'S-01', type: FacilityType.SILO },
  { code: 'S-02', type: FacilityType.SILO },
  { code: 'S-03', type: FacilityType.SILO },
  { code: 'W-01', type: FacilityType.WAREHOUSE },
  { code: 'W-02', type: FacilityType.WAREHOUSE },
  { code: 'W-03', type: FacilityType.WAREHOUSE },
] as const;

/** client index (0–2) → [productName, quantityMt][] */
export const SEED_INVENTORY: ReadonlyArray<
  ReadonlyArray<readonly [string, number]>
> = [
  [
    ['Yellow Corn', 8000],
    ['Soybean', 6000],
  ],
  [
    ['Yellow Corn', 5000],
    ['Malt', 7500],
  ],
  [
    ['Soybean', 5500],
    ['White Rice', 5000],
  ],
];
