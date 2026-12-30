export type AdminRole = 
  | 'Admin'
  | 'Manager' 
  | 'Supervisor';

export type UserRole = AdminRole | 'User';

export type SupervisorModule = 
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'suppliers'
  | 'payments'
  | 'coupons'
  | 'reviews'
  | 'reports'
  | 'website'
  | 'notifications'
  | 'settings';

export interface Supervisor {
  id: string;
  name: string;
  email: string;
  phone: string;
  shift: string;
  status: 'Active' | 'Inactive' | 'On Leave';
  avatar?: string;
  pinCode?: string;
  createdDate: string;
  permissions: SupervisorModule[];
}

export interface ReportItem {
  [key: string]: any;
}


export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: UserRole;
  avatar?: string;
  profileImage?: string;
  department?: string;
  isActive?: boolean;
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type FreshnessStatus = 'Fresh Catch Today' | 'Chilled 0-4°C' | 'Frozen -18°C' | 'Sun Dried';
export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  subCategory: string;
  brand: string;
  weight: number;
  unit: 'kg' | 'g' | 'pack' | 'piece';
  mrp: number;
  sellingPrice: number;
  discount: number; // percentage
  gstPercent: number;
  barcode: string;
  sku: string;
  freshnessStatus: FreshnessStatus;
  stockStatus: StockStatus;
  stockQuantity: number;
  isVisible: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  images: string[];
  videoUrl?: string;
  rating: number;
  totalReviews: number;
  totalSold: number;
  supplierId?: string;
}

export interface Category {
  id: string;
  name: string;
  code: string;
  image: string;
  subCategories: string[];
  itemCount: number;
  isHidden: boolean;
  displayOrder: number;
}

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber: string;
  currentStock: number;
  availableStock: number;
  reservedStock: number;
  minThreshold: number;
  costPrice: number;
  expiryDate: string;
  warehouseLocation: string;
  supplierName: string;
  status: 'Normal' | 'Low' | 'Critical' | 'Expired';
  lastUpdated: string;
}

export interface StockMovement {
  id: string;
  inventoryId: string;
  productName: string;
  type: 'Stock In' | 'Stock Out' | 'Adjustment' | 'Order Reservation' | 'Damage Return';
  quantity: number;
  reason: string;
  timestamp: string;
  staffName: string;
}

export type DeliveryStatus = 
  | 'New' 
  | 'Confirmed' 
  | 'Preparing' 
  | 'Packed' 
  | 'Ready to Ship' 
  | 'Shipped' 
  | 'Delivered' 
  | 'Cancelled' 
  | 'Returned' 
  | 'Refunded';

export type PaymentMethod = 'Razorpay' | 'Stripe' | 'UPI' | 'Cash on Delivery';
export type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  unit: string;
  image: string;
}

export interface OrderStatusEvent {
  status: DeliveryStatus;
  timestamp: string;
  staff?: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  items: OrderItem[];
  totalAmount: number;
  taxAmount: number;
  deliveryFee: number;
  discountAmount: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  assignedStaff?: string;
  notes?: string;
  statusHistory?: OrderStatusEvent[];
  createdAt: string;
  updatedAt?: string;
}

export interface PlatformAlert {
  id: string;
  category: 'LowStock' | 'Expiry' | 'Order' | 'Security' | 'System';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  message: string;
  entityId?: string;
  timestamp: string;
  read: boolean;
}

export interface BatchFreshnessInfo {
  inventoryId: string;
  productId: string;
  productName: string;
  batchNumber: string;
  warehouseLocation: string;
  expiryDate: string;
  hoursRemaining: number;
  daysRemaining: number;
  freshnessLevel: 'Fresh' | 'Expiring Soon' | 'Critical' | 'Expired';
  temperatureBand: string;
  availableStock: number;
  minThreshold: number;
  stockHealth: 'Normal' | 'Low' | 'Critical' | 'Out of Stock';
}

export interface InvoiceData {
  invoiceNumber: string;
  orderId: string;
  orderNumber: string;
  issuedAt: string;
  merchant: {
    name: string;
    gstNumber: string;
    address: string;
    supportPhone: string;
  };
  customer: {
    name: string;
    phone: string;
    email: string;
    address: string;
  };
  items: Array<{
    name: string;
    unit: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  taxAmount: number;
  deliveryFee: number;
  discountAmount: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  storageNote: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  rewardPoints: number;
  status: 'Active' | 'Blocked' | 'VIP';
  joinedDate: string;
  address: string;
  notes?: string;
}

export interface Supplier {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  gstNumber: string;
  productsSupplied: string[];
  outstandingBalance: number;
  totalPurchases: number;
  address: string;
  status: 'Active' | 'Inactive';
}

export interface PaymentRecord {
  id: string;
  transactionId: string;
  orderId: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  status: 'Success' | 'Failed' | 'Pending' | 'Refunded';
  timestamp: string;
  gatewayResponseCode?: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: 'Percentage' | 'Flat' | 'Free Shipping' | 'Combo';
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
  usageLimit: number;
  timesUsed: number;
  expiryDate: string;
  isActive: boolean;
}

export interface FlashSaleOffer {
  badge: string;
  title: string;
  subtitle: string;
  isActive: boolean;
  hours: number;
  minutes: number;
  seconds?: number;
  discountPercentage?: number;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  status: 'Approved' | 'Pending' | 'Rejected' | 'Spam';
  adminReply?: string;
  date: string;
}

export interface WebsiteBanner {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  type: 'Hero Slider' | 'Offers Banner' | 'Category Banner';
  isVisible: boolean;
  sortOrder: number;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  isVisible: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  avatar: string;
  rating: number;
  isVisible: boolean;
}

export type HomeSectionId = 
  | 'categories'
  | 'flash_sale'
  | 'fresh_catch'
  | 'most_ordered'
  | 'harbor_promise';

export interface HomeSectionConfig {
  id: HomeSectionId;
  name: string;
  badge: string;
  title: string;
  subtitle?: string;
  isVisible: boolean;
  itemLimit: number;
}

export interface HomeLayoutSettings {
  primaryFirstDisplay: 'fresh_catch' | 'most_ordered';
  sectionOrder: HomeSectionId[];
  sections: Record<HomeSectionId, {
    badge: string;
    title: string;
    subtitle?: string;
    isVisible: boolean;
    itemLimit: number;
  }>;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  admin: string;
  action: string;
  details: string;
  ip: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'Order' | 'LowStock' | 'Refund' | 'Supplier' | 'System';
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface AppSettings {
  companyName: string;
  companyLogo: string;
  gstNumber: string;
  businessAddress: string;
  phone: string;
  email: string;
  businessHours: string;
  shippingCharge: number;
  freeShippingThreshold: number;
  taxPercent: number;
  razorpayEnabled: boolean;
  stripeEnabled: boolean;
  upiEnabled: boolean;
  codEnabled: boolean;
  autoLowStockNotify: boolean;
  themeMode: 'light' | 'dark';
  smsApiConfigured: boolean;
  emailApiConfigured: boolean;
}

export interface LoginHistory {
  id: string;
  user: string;
  action: string;
  ip: string;
  timestamp: string;
  device: string;
}

export type SeafoodCutPreference = 
  | 'Curry Cut (Medium Pieces)' 
  | 'Steaks / Slices' 
  | 'Whole Cleaned (Gutted & Scaled)' 
  | 'Boneless Fillet' 
  | 'Headless & Deveined' 
  | 'Biryani Cut' 
  | 'Fry Cut (Thin)';

export interface CustomerCartItem {
  id: string;
  product: Product;
  cutPreference: SeafoodCutPreference;
  selectedWeight: string;
  weightInKg: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface SeafoodRecipe {
  id: string;
  title: string;
  titleTa: string;
  description: string;
  descriptionTa: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Chef Special';
  image: string;
  mainSeafoodProductId: string;
  mainSeafoodName: string;
  ingredients: string[];
  instructions: string[];
  tags: string[];
}

export type StorefrontLanguage = 'en' | 'ta';

