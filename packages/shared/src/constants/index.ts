export const APP_ROLES = ['Admin', 'Manager', 'Supervisor', 'User'] as const;

export const ORDER_STATUSES = [
  'New',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Returned',
] as const;

export const FRESHNESS_STATUSES = [
  'Fresh Catch Today',
  'Chilled 0-4°C',
  'Frozen -18°C',
  'Sun Dried',
] as const;

export const DEFAULT_DELIVERY_RATE_PER_KM = 10;
export const DEFAULT_HARBOUR_HUB = 'Parangipettai Fishing Port Hub (608502)';

export const SERVICE_PORTS = {
  client: 3000,
  admin: 3001,
  supervisor: 3002,
  api: 5000,
  postgres: 5432,
} as const;

export * from './mockData';
export * from './exportUtils';
