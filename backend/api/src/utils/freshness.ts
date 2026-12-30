export type FreshnessLevel = 'Fresh' | 'Expiring Soon' | 'Critical' | 'Expired';

export interface BatchFreshnessInfo {
  inventoryId: string;
  productId: string;
  productName: string;
  batchNumber: string;
  warehouseLocation: string;
  expiryDate: string;
  hoursRemaining: number;
  daysRemaining: number;
  freshnessLevel: FreshnessLevel;
  temperatureBand: string;
  availableStock: number;
  minThreshold: number;
  stockHealth: 'Normal' | 'Low' | 'Critical' | 'Out of Stock';
}

export function evaluateBatchFreshness(item: any): BatchFreshnessInfo {
  const now = Date.now();
  const expiryTime = item.expiryDate ? new Date(item.expiryDate).getTime() : now + 72 * 3600 * 1000;
  const diffMs = expiryTime - now;
  const hoursRemaining = Math.round(diffMs / (1000 * 60 * 60));
  const daysRemaining = Number((diffMs / (1000 * 60 * 60 * 24)).toFixed(1));

  let freshnessLevel: FreshnessLevel = 'Fresh';
  if (diffMs <= 0) {
    freshnessLevel = 'Expired';
  } else if (hoursRemaining <= 24) {
    freshnessLevel = 'Critical';
  } else if (hoursRemaining <= 48) {
    freshnessLevel = 'Expiring Soon';
  }

  const available = Number(item.availableStock ?? 0);
  const threshold = Number(item.minThreshold ?? 10);
  let stockHealth: 'Normal' | 'Low' | 'Critical' | 'Out of Stock' = 'Normal';
  if (available <= 0) {
    stockHealth = 'Out of Stock';
  } else if (available <= Math.max(5, Math.floor(threshold / 2))) {
    stockHealth = 'Critical';
  } else if (available <= threshold) {
    stockHealth = 'Low';
  }

  const location = String(item.warehouseLocation || '').toLowerCase();
  const temperatureBand = location.includes('freezer') || location.includes('-18')
    ? 'Frozen (-18°C)'
    : location.includes('live') || location.includes('tank')
      ? 'Live Tank (18-22°C)'
      : 'Chilled (0-4°C)';

  return {
    inventoryId: item.id,
    productId: item.productId,
    productName: item.productName,
    batchNumber: item.batchNumber || 'N/A',
    warehouseLocation: item.warehouseLocation || 'Cold Storage',
    expiryDate: item.expiryDate,
    hoursRemaining,
    daysRemaining,
    freshnessLevel,
    temperatureBand,
    availableStock: available,
    minThreshold: threshold,
    stockHealth,
  };
}

export function deriveInventoryStatus(item: any): 'Normal' | 'Low' | 'Critical' | 'Expired' {
  const info = evaluateBatchFreshness(item);
  if (info.freshnessLevel === 'Expired') return 'Expired';
  if (info.stockHealth === 'Out of Stock' || info.stockHealth === 'Critical' || info.freshnessLevel === 'Critical') {
    return 'Critical';
  }
  if (info.stockHealth === 'Low' || info.freshnessLevel === 'Expiring Soon') {
    return 'Low';
  }
  return 'Normal';
}
