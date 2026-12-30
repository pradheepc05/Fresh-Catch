import { 
  Product, 
  Category, 
  InventoryItem, 
  Order, 
  Customer, 
  Supplier, 
  Coupon, 
  Review, 
  SeafoodRecipe, 
  DeliveryStatus,
  StockMovement,
  BatchFreshnessInfo,
  PlatformAlert,
  InvoiceData
} from '../../shared/src/types';
import { SEAFOOD_RECIPES } from '../../shared/src/constants/mockData';

const API_BASE_URL: string =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_URL) || '/api/v1';

export type AppScope = 'admin' | 'supervisor' | 'client';

function detectAppScope(): AppScope {
  if (typeof window === 'undefined') return 'client';
  const port = window.location.port;
  const path = window.location.pathname;
  if (port === '1000' || path.startsWith('/admin')) return 'admin';
  if (port === '3000' || path.startsWith('/supervisor')) return 'supervisor';
  return 'client';
}

export function getTokenStorageKeys(scope: AppScope = detectAppScope()) {
  return {
    access: `fc_${scope}_jwt`,
    refresh: `fc_${scope}_refresh_token`,
    user: `fc_${scope}_user`,
  };
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

class ApiService {
  private baseUrl: string;
  private scope: AppScope;

  constructor(scope?: AppScope) {
    this.baseUrl = API_BASE_URL;
    this.scope = scope || detectAppScope();
  }

  getScope(): AppScope {
    return this.scope;
  }

  setScope(scope: AppScope) {
    this.scope = scope;
  }

  getAccessToken(): string {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(getTokenStorageKeys(this.scope).access) || '';
  }

  setTokens(accessToken: string, refreshToken?: string) {
    if (typeof window === 'undefined') return;
    const keys = getTokenStorageKeys(this.scope);
    localStorage.setItem(keys.access, accessToken);
    if (refreshToken) {
      localStorage.setItem(keys.refresh, refreshToken);
    }
  }

  clearTokens() {
    if (typeof window === 'undefined') return;
    const keys = getTokenStorageKeys(this.scope);
    localStorage.removeItem(keys.access);
    localStorage.removeItem(keys.refresh);
    localStorage.removeItem(keys.user);
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getAccessToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };
    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: response.statusText }));
      if (response.status === 401 && typeof window !== 'undefined' && !endpoint.includes('/login')) {
        this.clearTokens();
        window.dispatchEvent(new CustomEvent('fc:session-expired', { detail: { scope: this.scope } }));
      }
      throw new ApiError(err.message || `API Request Failed: ${response.statusText}`, response.status);
    }

    return await response.json();
  }

  // Separated Authentication APIs
  async adminLogin(credentials: { email: string; password: string }): Promise<{ success: boolean; token: string; refreshToken: string; user: any; message: string; audience: string }> {
    const res = await this.request<{ success: boolean; token: string; refreshToken: string; user: any; message: string; audience: string }>('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (res.token) this.setTokens(res.token, res.refreshToken);
    return res;
  }

  async supervisorLogin(credentials: { email: string; password: string }): Promise<{ success: boolean; token: string; refreshToken: string; user: any; message: string; audience: string }> {
    const res = await this.request<{ success: boolean; token: string; refreshToken: string; user: any; message: string; audience: string }>('/auth/supervisor/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (res.token) this.setTokens(res.token, res.refreshToken);
    return res;
  }

  async customerLogin(credentials: { email: string; password: string }): Promise<{ success: boolean; token: string; refreshToken: string; user: any; message: string; audience: string }> {
    const res = await this.request<{ success: boolean; token: string; refreshToken: string; user: any; message: string; audience: string }>('/auth/customer/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (res.token) this.setTokens(res.token, res.refreshToken);
    return res;
  }

  async register(data: { name: string; email: string; phone: string; password?: string; confirmPassword?: string }): Promise<{ success: boolean; token: string; refreshToken: string; user: any; message: string }> {
    const res = await this.request<{ success: boolean; token: string; refreshToken: string; user: any; message: string }>('/auth/customer/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    if (res.token) {
      this.setTokens(res.token, res.refreshToken);
    }
    return res;
  }

  async login(credentials: { email: string; password?: string; role?: string }): Promise<{ success: boolean; token: string; refreshToken: string; user: any; message: string }> {
    const res = await this.request<{ success: boolean; token: string; refreshToken: string; user: any; message: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    if (res.token) {
      this.setTokens(res.token, res.refreshToken);
    }
    return res;
  }

  async logout(): Promise<{ success: boolean; message: string }> {
    const keys = getTokenStorageKeys(this.scope);
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem(keys.refresh) || undefined : undefined;
    try {
      await this.request<{ success: boolean; message: string }>('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Ignore network errors on logout
    }
    this.clearTokens();
    return { success: true, message: "Logged out" };
  }

  async refresh(): Promise<{ success: boolean; token: string; refreshToken: string }> {
    const keys = getTokenStorageKeys(this.scope);
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem(keys.refresh) : null;
    const res = await this.request<{ success: boolean; token: string; refreshToken: string }>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken })
    });
    if (res.token) {
      this.setTokens(res.token, res.refreshToken);
    }
    return res;
  }

  async getProfile(): Promise<{ success: boolean; user: any }> {
    return this.request<{ success: boolean; user: any }>('/auth/profile');
  }

  async updateProfile(data: { name?: string; phone?: string; profileImage?: string; avatar?: string }): Promise<{ success: boolean; user: any; message: string }> {
    return this.request<{ success: boolean; user: any; message: string }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async changePassword(passwords: { currentPassword: string; newPassword: string }): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwords)
    });
  }

  // Products API
  async getProducts(): Promise<Product[]> {
    return this.request<Product[]>('/products');
  }

  async getProductById(id: string): Promise<Product> {
    return this.request<Product>(`/products/${id}`);
  }

  async createProduct(product: Product): Promise<Product> {
    return this.request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(product)
    });
  }

  async updateProduct(product: Product): Promise<Product> {
    return this.request<Product>(`/products/${product.id}`, {
      method: 'PUT',
      body: JSON.stringify(product)
    });
  }

  async deleteProduct(id: string): Promise<{ success: boolean; id: string }> {
    return this.request<{ success: boolean; id: string }>(`/products/${id}`, {
      method: 'DELETE'
    });
  }

  // Categories API
  async getCategories(): Promise<Category[]> {
    return this.request<Category[]>('/categories');
  }

  async createCategory(category: Category): Promise<Category> {
    return this.request<Category>('/categories', {
      method: 'POST',
      body: JSON.stringify(category)
    });
  }

  async updateCategory(category: Category): Promise<Category> {
    return this.request<Category>(`/categories/${category.id}`, {
      method: 'PUT',
      body: JSON.stringify(category)
    });
  }

  async deleteCategory(id: string): Promise<{ success: boolean; id: string }> {
    return this.request<{ success: boolean; id: string }>(`/categories/${id}`, {
      method: 'DELETE'
    });
  }

  // Inventory API
  async getInventory(): Promise<InventoryItem[]> {
    return this.request<InventoryItem[]>('/inventory');
  }

  async updateInventoryStock(id: string, availableStock: number, reason: string): Promise<InventoryItem> {
    return this.request<InventoryItem>(`/inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ availableStock, reason })
    });
  }

  async restockProduct(productId: string, addQty: number, supplierName?: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>('/inventory/restock', {
      method: 'POST',
      body: JSON.stringify({ productId, addQty, supplierName })
    });
  }

  async getStockMovements(): Promise<StockMovement[]> {
    return this.request<StockMovement[]>('/inventory/movements');
  }

  async getFreshnessReport(): Promise<{ summary: Record<string, number>; batches: BatchFreshnessInfo[] }> {
    return this.request<{ summary: Record<string, number>; batches: BatchFreshnessInfo[] }>('/inventory/freshness');
  }

  // Alerts & Notifications API
  async getAlerts(): Promise<{
    total: number;
    unread: number;
    critical: number;
    lowStock: number;
    expiry: number;
    alerts: PlatformAlert[];
  }> {
    return this.request('/notifications/alerts');
  }

  async markAlertRead(payload: { alertId?: string; markAll?: boolean }): Promise<{ success: boolean; readCount: number }> {
    return this.request('/notifications/read', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Order Invoice & Tracking API
  async getOrderInvoice(orderId: string): Promise<InvoiceData> {
    return this.request<InvoiceData>(`/orders/${orderId}/invoice`);
  }

  async getOrderTracking(orderId: string): Promise<any> {
    return this.request<any>(`/orders/${orderId}/tracking`);
  }

  // Reports & Analytics API
  async getSalesReport(): Promise<{ totals: any; rows: any[] }> {
    return this.request('/reports/sales');
  }

  async getInventoryReport(): Promise<{
    totalValuation: number;
    totalBatches: number;
    lowStockBatches: number;
    expiringBatches: number;
    movementsCount: number;
    batches: any[];
  }> {
    return this.request('/reports/inventory');
  }

  // Security & Audit Logs API
  async getAuditLogs(): Promise<any[]> {
    return this.request<any[]>('/audit-logs');
  }

  async getRbacMatrix(): Promise<{ roles: string[]; permissions: any[] }> {
    return this.request('/auth/rbac-matrix');
  }

  // Orders API
  async getOrders(): Promise<Order[]> {
    return this.request<Order[]>('/orders');
  }

  async getOrderById(id: string): Promise<Order> {
    return this.request<Order>(`/orders/${id}`);
  }

  async createOrder(orderData: Partial<Order>): Promise<{ success: boolean; order: Order }> {
    return this.request<{ success: boolean; order: Order }>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  async updateOrderStatus(orderId: string, status: DeliveryStatus, assignedStaff?: string): Promise<Order> {
    return this.request<Order>(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ deliveryStatus: status, assignedStaff })
    });
  }

  // Customers API
  async getCustomers(): Promise<Customer[]> {
    return this.request<Customer[]>('/customers');
  }

  async toggleCustomerBlock(id: string): Promise<Customer> {
    return this.request<Customer>(`/customers/${id}/toggle-block`, {
      method: 'PUT'
    });
  }

  // Suppliers API
  async getSuppliers(): Promise<Supplier[]> {
    return this.request<Supplier[]>('/suppliers');
  }

  async createSupplier(supplier: Supplier): Promise<Supplier> {
    return this.request<Supplier>('/suppliers', {
      method: 'POST',
      body: JSON.stringify(supplier)
    });
  }

  async updateSupplier(supplier: Supplier): Promise<Supplier> {
    return this.request<Supplier>(`/suppliers/${supplier.id}`, {
      method: 'PUT',
      body: JSON.stringify(supplier)
    });
  }

  async deleteSupplier(id: string): Promise<{ success: boolean; id: string }> {
    return this.request<{ success: boolean; id: string }>(`/suppliers/${id}`, {
      method: 'DELETE'
    });
  }

  // Coupons API
  async getCoupons(): Promise<Coupon[]> {
    return this.request<Coupon[]>('/coupons');
  }

  async createCoupon(coupon: Coupon): Promise<Coupon> {
    return this.request<Coupon>('/coupons', {
      method: 'POST',
      body: JSON.stringify(coupon)
    });
  }

  async deleteCoupon(id: string): Promise<{ success: boolean; id: string }> {
    return this.request<{ success: boolean; id: string }>(`/coupons/${id}`, {
      method: 'DELETE'
    });
  }

  // Reviews API
  async getReviews(): Promise<Review[]> {
    return this.request<Review[]>('/reviews');
  }

  async updateReviewStatus(id: string, status: 'Approved' | 'Pending' | 'Rejected' | 'Spam', reply?: string): Promise<Review> {
    return this.request<Review>(`/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status, adminReply: reply })
    });
  }

  async deleteReview(id: string): Promise<{ success: boolean; id: string }> {
    return this.request<{ success: boolean; id: string }>(`/reviews/${id}`, {
      method: 'DELETE'
    });
  }

  // Dashboard Stats
  async getDashboardStats(): Promise<any> {
    return this.request<any>('/dashboard/stats');
  }

  // Recipes API
  async getRecipes(): Promise<SeafoodRecipe[]> {
    return SEAFOOD_RECIPES;
  }

  // Supervisors API (ADMIN only)
  async getSupervisors(): Promise<any[]> {
    return this.request<any[]>('/supervisors');
  }

  async createSupervisor(data: { name: string; email: string; password: string; phone?: string; department?: string; shift?: string }): Promise<any> {
    return this.request<any>('/supervisors', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteSupervisor(id: string): Promise<{ success: boolean; id: string }> {
    return this.request<{ success: boolean; id: string }>(`/supervisors/${id}`, {
      method: 'DELETE',
    });
  }

  // System Settings API (ADMIN only)
  async getSettings(): Promise<Record<string, any>> {
    return this.request<Record<string, any>>('/settings');
  }

  async updateSettings(settings: Record<string, any>): Promise<{ success: boolean; settings: Record<string, any> }> {
    return this.request<{ success: boolean; settings: Record<string, any> }>('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  // System Restore
  async restoreSystemData(): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>('/system/reset', {
      method: 'POST'
    });
  }
}

export const apiService = new ApiService();

