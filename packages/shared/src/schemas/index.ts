export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateRegisterPayload(payload: {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
}): ValidationResult {
  const errors: string[] = [];
  if (!payload.name?.trim()) errors.push('Name is required.');
  if (!payload.email || !validateEmail(payload.email)) errors.push('Valid email is required.');
  if (!payload.phone?.trim()) errors.push('Phone number is required.');
  if (!payload.password || payload.password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }
  if (payload.confirmPassword && payload.password !== payload.confirmPassword) {
    errors.push('Passwords do not match.');
  }
  return { valid: errors.length === 0, errors };
}

export function validateLoginPayload(payload: {
  email?: string;
  password?: string;
}): ValidationResult {
  const errors: string[] = [];
  if (!payload.email || !validateEmail(payload.email)) errors.push('Valid email is required.');
  if (!payload.password) errors.push('Password is required.');
  return { valid: errors.length === 0, errors };
}

export function validateProductPayload(payload: {
  name?: string;
  sellingPrice?: number;
  stockQuantity?: number;
}): ValidationResult {
  const errors: string[] = [];
  if (!payload.name?.trim()) errors.push('Product name is required.');
  if (payload.sellingPrice !== undefined && (Number.isNaN(Number(payload.sellingPrice)) || Number(payload.sellingPrice) < 0)) {
    errors.push('Selling price must be a non-negative number.');
  }
  if (payload.stockQuantity !== undefined && Number(payload.stockQuantity) < 0) {
    errors.push('Stock quantity cannot be negative.');
  }
  return { valid: errors.length === 0, errors };
}
