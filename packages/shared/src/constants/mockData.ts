import {
  Product,
  Category,
  InventoryItem,
  Order,
  Customer,
  Supplier,
  PaymentRecord,
  Coupon,
  Review,
  WebsiteBanner,
  FAQ,
  Testimonial,
  AuditLog,
  AppNotification,
  AppSettings,
  LoginHistory
} from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "PROD-7B-01",
    name: "Fresh Seer Fish / Surmai (Steaks)",
    description: "Premium wild-caught Seer Fish sliced into perfect thick curry/fry steaks. Delivered fresh, chilled with vacuum sealing.",
    category: "Fish",
    subCategory: "Sea Fish",
    brand: "Fresh Catch Gold",
    weight: 1,
    unit: "kg",
    mrp: 1250,
    sellingPrice: 1099,
    discount: 12,
    gstPercent: 5,
    barcode: "8901234567891",
    sku: "SF-SUR-1KG",
    freshnessStatus: "Fresh Catch Today",
    stockStatus: "In Stock",
    stockQuantity: 48,
    isVisible: true,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    images: [
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.9,
    totalReviews: 128,
    totalSold: 1420,
    supplierId: "SUP-01"
  },
  {
    id: "PROD-7B-02",
    name: "Jumbo Black Tiger Prawns (Cleaned & Deveined)",
    description: "Juicy, large size deveined tiger prawns ready for grilling, butter garlic fry, or coastal curries.",
    category: "Prawns",
    subCategory: "Tiger Prawns",
    brand: "Fresh Catch Ocean Prime",
    weight: 500,
    unit: "g",
    mrp: 850,
    sellingPrice: 749,
    discount: 11,
    gstPercent: 5,
    barcode: "8901234567892",
    sku: "PR-TIG-500G",
    freshnessStatus: "Fresh Catch Today",
    stockStatus: "In Stock",
    stockQuantity: 35,
    isVisible: true,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    images: [
      "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1559742811-822863c46f83?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.8,
    totalReviews: 95,
    totalSold: 980,
    supplierId: "SUP-02"
  },
  {
    id: "PROD-7B-03",
    name: "Live Mud Crab (Medium 400g-600g)",
    description: "High-meat density live mud crabs sourced directly from coastal estuaries. Extremely sweet and juicy meat.",
    category: "Crab",
    subCategory: "Sea Crab",
    brand: "Fresh Catch Fresh Catch",
    weight: 1,
    unit: "kg",
    mrp: 1400,
    sellingPrice: 1249,
    discount: 10,
    gstPercent: 5,
    barcode: "8901234567893",
    sku: "CR-MUD-1KG",
    freshnessStatus: "Fresh Catch Today",
    stockStatus: "Low Stock",
    stockQuantity: 6,
    isVisible: true,
    isFeatured: true,
    isTrending: true,
    isBestSeller: false,
    isNewArrival: false,
    images: [
      "https://images.unsplash.com/photo-1553659971-f01207815844?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.7,
    totalReviews: 64,
    totalSold: 410,
    supplierId: "SUP-01"
  },
  {
    id: "PROD-7B-04",
    name: "Atlantic Rock Lobster Tails",
    description: "Premium succulent rock lobster tails. Flash frozen at sea to preserve peak texture and richness.",
    category: "Lobster",
    subCategory: "Rock Lobster",
    brand: "Fresh Catch Reserve",
    weight: 500,
    unit: "g",
    mrp: 2400,
    sellingPrice: 2199,
    discount: 8,
    gstPercent: 5,
    barcode: "8901234567894",
    sku: "LB-ROC-500G",
    freshnessStatus: "Frozen -18°C",
    stockStatus: "In Stock",
    stockQuantity: 18,
    isVisible: true,
    isFeatured: true,
    isTrending: false,
    isBestSeller: false,
    isNewArrival: true,
    images: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.9,
    totalReviews: 42,
    totalSold: 215,
    supplierId: "SUP-03"
  },
  {
    id: "PROD-7B-05",
    name: "White Pomfret Whole (Cleaned)",
    description: "Delicate and mild white pomfret. Whole fish neatly cleaned and gutted for fry or curry.",
    category: "Fish",
    subCategory: "Sea Fish",
    brand: "Fresh Catch Gold",
    weight: 1,
    unit: "kg",
    mrp: 1600,
    sellingPrice: 1399,
    discount: 12,
    gstPercent: 5,
    barcode: "8901234567895",
    sku: "FS-POM-1KG",
    freshnessStatus: "Chilled 0-4°C",
    stockStatus: "In Stock",
    stockQuantity: 24,
    isVisible: true,
    isFeatured: false,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    images: [
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.9,
    totalReviews: 110,
    totalSold: 890,
    supplierId: "SUP-01"
  },
  {
    id: "PROD-7B-06",
    name: "Traditional Sun-Dried Anchovies (Nethili)",
    description: "Organically sun-dried and salted anchovies. Rich in Calcium and Omega-3, perfect for dry spicy roasts.",
    category: "Dry Fish",
    subCategory: "Salted Dry Fish",
    brand: "Fresh Catch Coastal Craft",
    weight: 250,
    unit: "g",
    mrp: 320,
    sellingPrice: 279,
    discount: 12,
    gstPercent: 5,
    barcode: "8901234567896",
    sku: "DF-ANC-250G",
    freshnessStatus: "Sun Dried",
    stockStatus: "In Stock",
    stockQuantity: 80,
    isVisible: true,
    isFeatured: false,
    isTrending: false,
    isBestSeller: false,
    isNewArrival: false,
    images: [
      "https://images.unsplash.com/photo-1508615039623-a25605d2b022?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.6,
    totalReviews: 53,
    totalSold: 640,
    supplierId: "SUP-04"
  },
  {
    id: "PROD-7B-07",
    name: "Malabar Fish Tikka Marinated (Ready to Cook)",
    description: "Fresh boneless fish cubes marinated in rich Malabar spices and yogurt. Just pan-sear or air fry in 10 minutes.",
    category: "Fish",
    subCategory: "Marinated Fish",
    brand: "Fresh Catch Chef Special",
    weight: 400,
    unit: "g",
    mrp: 499,
    sellingPrice: 429,
    discount: 14,
    gstPercent: 5,
    barcode: "8901234567897",
    sku: "RTC-TIK-400G",
    freshnessStatus: "Chilled 0-4°C",
    stockStatus: "In Stock",
    stockQuantity: 20,
    isVisible: true,
    isFeatured: true,
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true,
    images: [
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.8,
    totalReviews: 76,
    totalSold: 520,
    supplierId: "SUP-02"
  },
  {
    id: "PROD-7B-08",
    name: "Fresh Catch Ultimate Family Seafood Combo Pack",
    description: "Includes 1kg Seer Fish Steaks, 500g Tiger Prawns, and 500g White Pomfret. Save 20% on market prices!",
    category: "Combos",
    subCategory: "Family Feast",
    brand: "Fresh Catch Mega Saver",
    weight: 2.5,
    unit: "kg",
    mrp: 3250,
    sellingPrice: 2599,
    discount: 20,
    gstPercent: 5,
    barcode: "8901234567898",
    sku: "CMB-FAM-2.5KG",
    freshnessStatus: "Fresh Catch Today",
    stockStatus: "Low Stock",
    stockQuantity: 3,
    isVisible: true,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    images: [
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 5.0,
    totalReviews: 184,
    totalSold: 1250,
    supplierId: "SUP-01"
  },
  {
    id: "PROD-7B-09",
    name: "Atlantic Salmon Fillet (Skin-On / Boneless)",
    description: "Premium salmon fillets with natural oils and rich taste. Ideal for grilling, pan-searing, or baking with herbs.",
    category: "Fish",
    subCategory: "Fillets & Boneless",
    brand: "Fresh Catch Gold",
    weight: 500,
    unit: "g",
    mrp: 1100,
    sellingPrice: 949,
    discount: 13,
    gstPercent: 5,
    barcode: "8901234567899",
    sku: "FS-SAL-500G",
    freshnessStatus: "Chilled 0-4°C",
    stockStatus: "In Stock",
    stockQuantity: 30,
    isVisible: true,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true,
    images: [
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.9,
    totalReviews: 88,
    totalSold: 620,
    supplierId: "SUP-01"
  },
  {
    id: "PROD-7B-10",
    name: "Red Snapper / Sankara Whole (Cleaned)",
    description: "Juicy, sweet tasting Red Snapper cleaned, descaled, and gutted. Excellent for whole fish fry, tandoori, or curry.",
    category: "Fish",
    subCategory: "Sea Fish",
    brand: "Fresh Catch Fresh Catch",
    weight: 1,
    unit: "kg",
    mrp: 950,
    sellingPrice: 799,
    discount: 15,
    gstPercent: 5,
    barcode: "8901234567801",
    sku: "FS-SNP-1KG",
    freshnessStatus: "Fresh Catch Today",
    stockStatus: "In Stock",
    stockQuantity: 25,
    isVisible: true,
    isFeatured: true,
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true,
    images: [
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.8,
    totalReviews: 72,
    totalSold: 510,
    supplierId: "SUP-02"
  },
  {
    id: "PROD-7B-11",
    name: "Black Kingfish / Sheela (Curry Cut)",
    description: "Fresh wild-caught Black Kingfish neatly cut for traditional spicy fish curry. Firm white meat that holds shape when cooked.",
    category: "Fish",
    subCategory: "Sea Fish",
    brand: "Fresh Catch Fresh Catch",
    weight: 1,
    unit: "kg",
    mrp: 850,
    sellingPrice: 729,
    discount: 14,
    gstPercent: 5,
    barcode: "8901234567800",
    sku: "FS-KNG-1KG",
    freshnessStatus: "Fresh Catch Today",
    stockStatus: "In Stock",
    stockQuantity: 40,
    isVisible: true,
    isFeatured: false,
    isTrending: true,
    isBestSeller: false,
    isNewArrival: false,
    images: [
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.7,
    totalReviews: 54,
    totalSold: 430,
    supplierId: "SUP-01"
  },
  {
    id: "PROD-7B-12",
    name: "Fresh Basa Fillet (100% Boneless)",
    description: "Soft, smooth white fish fillets with zero bones. Ideal for fish fingers, sizzlers, and Asian garlic butter fries.",
    category: "Fish",
    subCategory: "Fillets & Boneless",
    brand: "Fresh Catch Gold",
    weight: 1,
    unit: "kg",
    mrp: 600,
    sellingPrice: 499,
    discount: 16,
    gstPercent: 5,
    barcode: "8901234567802",
    sku: "FS-BAS-1KG",
    freshnessStatus: "Chilled 0-4°C",
    stockStatus: "In Stock",
    stockQuantity: 50,
    isVisible: true,
    isFeatured: false,
    isTrending: false,
    isBestSeller: true,
    isNewArrival: false,
    images: [
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800"
    ],
    rating: 4.6,
    totalReviews: 98,
    totalSold: 1100,
    supplierId: "SUP-03"
  }
];

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: "CAT-01",
    name: "Fish",
    code: "FISH",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=300",
    subCategories: ["Sea Fish", "Freshwater Fish", "Fillets & Boneless", "Steaks"],
    itemCount: 6,
    isHidden: false,
    displayOrder: 1
  },
  {
    id: "CAT-02",
    name: "Prawns",
    code: "PRAWNS",
    image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&q=80&w=300",
    subCategories: ["Tiger Prawns", "White Prawns", "Cleaned & Deveined", "Small Curry Prawns"],
    itemCount: 1,
    isHidden: false,
    displayOrder: 2
  },
  {
    id: "CAT-03",
    name: "Crab",
    code: "CRAB",
    image: "https://images.unsplash.com/photo-1553659971-f01207815844?auto=format&fit=crop&q=80&w=300",
    subCategories: ["Sea Crab", "Live Mud Crab", "Crab Meat Claws"],
    itemCount: 1,
    isHidden: false,
    displayOrder: 3
  },
  {
    id: "CAT-04",
    name: "Lobster",
    code: "LOBSTER",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=300",
    subCategories: ["Rock Lobster", "Spiny Lobster", "Lobster Tails"],
    itemCount: 1,
    isHidden: false,
    displayOrder: 4
  },
  {
    id: "CAT-05",
    name: "Shellfish",
    code: "SHELLFISH",
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=300",
    subCategories: ["Squid & Calamari", "Clams", "Mussels", "Octopus"],
    itemCount: 0,
    isHidden: false,
    displayOrder: 5
  },
  {
    id: "CAT-06",
    name: "Dry Fish",
    code: "DRY_FISH",
    image: "https://images.unsplash.com/photo-1508615039623-a25605d2b022?auto=format&fit=crop&q=80&w=300",
    subCategories: ["Salted Dry Fish", "Dry Prawns", "Unsalted Oven Dried"],
    itemCount: 0,
    isHidden: false,
    displayOrder: 6
  }
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: "INV-001",
    productId: "PROD-7B-01",
    productName: "Fresh Seer Fish / Surmai (Steaks)",
    sku: "SF-SUR-1KG",
    batchNumber: "BATCH-2026-07-A1",
    currentStock: 48,
    availableStock: 42,
    reservedStock: 6,
    minThreshold: 15,
    costPrice: 850,
    expiryDate: "2026-08-03",
    warehouseLocation: "Cold Store Bay 1 (0-2°C)",
    supplierName: "Coastline Fisheries Ltd",
    status: "Normal",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "INV-002",
    productId: "PROD-7B-02",
    productName: "Jumbo Black Tiger Prawns",
    sku: "PR-TIG-500G",
    batchNumber: "BATCH-2026-07-B2",
    currentStock: 35,
    availableStock: 30,
    reservedStock: 5,
    minThreshold: 10,
    costPrice: 520,
    expiryDate: "2026-08-04",
    warehouseLocation: "Cold Store Bay 2 (-4°C)",
    supplierName: "Arabian Sea Marine Foods",
    status: "Normal",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "INV-003",
    productId: "PROD-7B-03",
    productName: "Live Mud Crab (Medium)",
    sku: "CR-MUD-1KG",
    batchNumber: "BATCH-2026-07-C1",
    currentStock: 6,
    availableStock: 4,
    reservedStock: 2,
    minThreshold: 10,
    costPrice: 920,
    expiryDate: "2026-08-02",
    warehouseLocation: "Aquarium Tank Bay 3",
    supplierName: "Coastline Fisheries Ltd",
    status: "Low",
    lastUpdated: new Date().toISOString()
  },
  {
    id: "INV-004",
    productId: "PROD-7B-08",
    productName: "Fresh Catch Ultimate Family Combo",
    sku: "CMB-FAM-2.5KG",
    batchNumber: "BATCH-2026-07-CM1",
    currentStock: 3,
    availableStock: 2,
    reservedStock: 1,
    minThreshold: 8,
    costPrice: 1850,
    expiryDate: "2026-08-03",
    warehouseLocation: "Assembly Bay A",
    supplierName: "Fresh Catch Internal Assembly",
    status: "Critical",
    lastUpdated: new Date().toISOString()
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ORD-7B-9001",
    orderNumber: "#7B-9001",
    customerName: "Vikramaditya Verma",
    customerPhone: "+91 98401 23456",
    customerEmail: "vikram.verma@example.com",
    shippingAddress: "Flat 402, Sea Coast Apartments, Marine Drive, Mumbai - 400020",
    items: [
      { productId: "PROD-7B-01", name: "Fresh Seer Fish / Surmai (Steaks)", price: 1099, quantity: 2, unit: "kg", image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=200" },
      { productId: "PROD-7B-02", name: "Jumbo Black Tiger Prawns", price: 749, quantity: 1, unit: "500g", image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&q=80&w=200" }
    ],
    totalAmount: 2947,
    taxAmount: 147.35,
    deliveryFee: 50,
    discountAmount: 200,
    grandTotal: 2944.35,
    paymentMethod: "Razorpay",
    paymentStatus: "Paid",
    deliveryStatus: "Preparing",
    assignedStaff: "Ramesh (Dispatch Lead)",
    notes: "Deliver before 1:00 PM for lunch party. Keep insulated ice gel pack.",
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString()
  },
  {
    id: "ORD-7B-9002",
    orderNumber: "#7B-9002",
    customerName: "Priya Sundaram",
    customerPhone: "+91 97100 88776",
    customerEmail: "priya.sundaram@example.com",
    shippingAddress: "Door 14, Lotus Villa, Besant Nagar, Chennai - 600090",
    items: [
      { productId: "PROD-7B-05", name: "White Pomfret Whole", price: 1399, quantity: 1, unit: "kg", image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=200" }
    ],
    totalAmount: 1399,
    taxAmount: 69.95,
    deliveryFee: 0,
    discountAmount: 100,
    grandTotal: 1368.95,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    deliveryStatus: "Shipped",
    assignedStaff: "Arun (Express Rider #12)",
    notes: "Ring bell twice, leave with security if non-responsive.",
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString()
  },
  {
    id: "ORD-7B-9003",
    orderNumber: "#7B-9003",
    customerName: "Dr. K. R. Nambiar",
    customerPhone: "+91 94470 55123",
    customerEmail: "kr.nambiar@example.com",
    shippingAddress: "32 Kerala House, Panampilly Nagar, Kochi - 682036",
    items: [
      { productId: "PROD-7B-08", name: "Fresh Catch Family Seafood Combo", price: 2599, quantity: 1, unit: "pack", image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=200" }
    ],
    totalAmount: 2599,
    taxAmount: 129.95,
    deliveryFee: 0,
    discountAmount: 0,
    grandTotal: 2728.95,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    deliveryStatus: "New",
    assignedStaff: "Pending Staff Assignment",
    notes: "Requires COD Cash collection ₹2729.",
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString()
  },
  {
    id: "ORD-7B-9004",
    orderNumber: "#7B-9004",
    customerName: "Ananya Deshmukh",
    customerPhone: "+91 91678 99001",
    customerEmail: "ananya.d@example.com",
    shippingAddress: "B-201 Oceanic Heights, Bandra West, Mumbai - 400050",
    items: [
      { productId: "PROD-7B-04", name: "Atlantic Rock Lobster Tails", price: 2199, quantity: 2, unit: "pack", image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=200" }
    ],
    totalAmount: 4398,
    taxAmount: 219.9,
    deliveryFee: 0,
    discountAmount: 500,
    grandTotal: 4117.9,
    paymentMethod: "Stripe",
    paymentStatus: "Paid",
    deliveryStatus: "Delivered",
    assignedStaff: "Sanjay (Senior Delivery)",
    notes: "Delivered successfully with temperature log sticker attached.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: "CUST-001",
    name: "Vikramaditya Verma",
    email: "vikram.verma@example.com",
    phone: "+91 98401 23456",
    totalOrders: 18,
    totalSpent: 42800,
    rewardPoints: 850,
    status: "VIP",
    joinedDate: "2025-01-15",
    address: "Flat 402, Sea Coast Apartments, Marine Drive, Mumbai",
    notes: "Prefers thick cut surmai steaks only. High value repeat customer."
  },
  {
    id: "CUST-002",
    name: "Priya Sundaram",
    email: "priya.sundaram@example.com",
    phone: "+91 97100 88776",
    totalOrders: 9,
    totalSpent: 18450,
    rewardPoints: 360,
    status: "Active",
    joinedDate: "2025-03-22",
    address: "Door 14, Lotus Villa, Besant Nagar, Chennai",
    notes: "Orders white pomfret and deveined prawns every Saturday."
  },
  {
    id: "CUST-003",
    name: "Rohan Kapoor",
    email: "rohan.kapoor@example.com",
    phone: "+91 98112 33445",
    totalOrders: 2,
    totalSpent: 3200,
    rewardPoints: 50,
    status: "Active",
    joinedDate: "2026-06-10",
    address: "B-12 Vasant Kunj, New Delhi",
    notes: "First time lobster tail buyer."
  },
  {
    id: "CUST-004",
    name: "Suresh Pillai",
    email: "suresh.pillai@example.com",
    phone: "+91 99001 12233",
    totalOrders: 1,
    totalSpent: 850,
    rewardPoints: 0,
    status: "Blocked",
    joinedDate: "2026-07-01",
    address: "MG Road, Bengaluru",
    notes: "Blocked due to repeated fake COD refusal at door step."
  }
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: "SUP-01",
    name: "Coastline Fisheries Ltd",
    company: "Coastline Marine Pvt Ltd",
    phone: "+91 98200 11223",
    email: "orders@coastlinefisheries.com",
    gstNumber: "27AAACC1234F1Z5",
    productsSupplied: ["Fresh Seer Fish", "Mud Crab", "White Pomfret"],
    outstandingBalance: 125000,
    totalPurchases: 2850000,
    address: "Dock 4, Sasoon Dock, Colaba, Mumbai - 400005",
    status: "Active"
  },
  {
    id: "SUP-02",
    name: "Arabian Sea Marine Foods",
    company: "Arabian Sea Exports Inc",
    phone: "+91 97440 99887",
    email: "sales@arabianseafoods.in",
    gstNumber: "32BBBCC9876D1Z2",
    productsSupplied: ["Black Tiger Prawns", "White Prawns", "Marinated Tikka"],
    outstandingBalance: 48000,
    totalPurchases: 1940000,
    address: "Harbour Road, Willingdon Island, Kochi - 682003",
    status: "Active"
  },
  {
    id: "SUP-03",
    name: "Malabar Aqua Exports",
    company: "Malabar Global Aqua Foods",
    phone: "+91 94433 22110",
    email: "contact@malabaraqua.com",
    gstNumber: "33DDDEE5432K1Z8",
    productsSupplied: ["Atlantic Lobster", "Calamari Rings"],
    outstandingBalance: 0,
    totalPurchases: 820000,
    address: "Deep Sea Port Zone, Mangalore - 575001",
    status: "Active"
  },
  {
    id: "SUP-04",
    name: "Bengal Bay Fresh Catch",
    company: "Bengal Bay Artisanal Fish Co",
    phone: "+91 98310 77665",
    email: "info@bengalbaycatch.in",
    gstNumber: "19FFFGG6789P1Z9",
    productsSupplied: ["Sun Dried Anchovies", "Dry Prawns"],
    outstandingBalance: 15000,
    totalPurchases: 450000,
    address: "Fisheries Jetty, Digha, West Bengal - 721428",
    status: "Active"
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: "COUP-01",
    code: "FRESH100",
    description: "Flat ₹100 OFF on orders above ₹999 for fresh catches.",
    type: "Flat",
    value: 100,
    minOrderValue: 999,
    usageLimit: 500,
    timesUsed: 312,
    expiryDate: "2026-12-31",
    isActive: true
  },
  {
    id: "COUP-02",
    code: "SEAFOOD20",
    description: "20% OFF on Family Combo Packs & Lobster items.",
    type: "Percentage",
    value: 20,
    minOrderValue: 1999,
    maxDiscount: 500,
    usageLimit: 200,
    timesUsed: 145,
    expiryDate: "2026-08-31",
    isActive: true
  },
  {
    id: "COUP-03",
    code: "SUNDAYSHIP",
    description: "Free express insulated delivery on all weekend orders.",
    type: "Free Shipping",
    value: 50,
    minOrderValue: 499,
    usageLimit: 1000,
    timesUsed: 620,
    expiryDate: "2026-10-15",
    isActive: true
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: "REV-101",
    productId: "PROD-7B-01",
    productName: "Fresh Seer Fish / Surmai (Steaks)",
    customerName: "Vikramaditya V.",
    rating: 5,
    title: "Unmatched Freshness!",
    comment: "The fish arrived chilled at 2°C with zero odor. Steaks were neatly cut and extremely juicy when fried. Fresh Catch is my default now!",
    status: "Approved",
    adminReply: "Thank you Vikramaditya! We strictly enforce same-day catch dispatch with cold chain delivery.",
    date: "2026-07-28"
  },
  {
    id: "REV-102",
    productId: "PROD-7B-02",
    productName: "Jumbo Black Tiger Prawns",
    customerName: "Meera R.",
    rating: 5,
    title: "Super clean and jumbo size",
    comment: "Made garlic butter prawns for guests. Everyone praised the texture. Deveined perfectly.",
    status: "Approved",
    date: "2026-07-29"
  },
  {
    id: "REV-103",
    productId: "PROD-7B-03",
    productName: "Live Mud Crab",
    customerName: "Ramesh K.",
    rating: 1,
    title: "Spam / Fraud review test",
    comment: "Buy crypto online now click link http://spam-site.xyz",
    status: "Spam",
    date: "2026-07-30"
  }
];

export const INITIAL_BANNERS: WebsiteBanner[] = [
  {
    id: "BAN-01",
    title: "Ocean Fresh Catch Delivered in 90 Minutes",
    subtitle: "Directly from harbor boats to your doorstep with 100% cold chain assurance.",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=1200",
    link: "/category/fish",
    type: "Hero Slider",
    isVisible: true,
    sortOrder: 1
  },
  {
    id: "BAN-02",
    title: "Weekend Seafood Grill Special - Flat 20% OFF",
    subtitle: "Use code SEAFOOD20 on Tiger Prawns & Rock Lobster Tails.",
    image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&q=80&w=1200",
    link: "/coupons",
    type: "Offers Banner",
    isVisible: true,
    sortOrder: 2
  }
];

export const INITIAL_FAQS: FAQ[] = [
  {
    id: "FAQ-01",
    question: "How do you ensure the fish stays fresh during delivery?",
    answer: "We use insulated food-grade EPS boxes filled with specialized non-toxic gel ice packs maintaining temperature between 0°C to 4°C throughout transport.",
    category: "Freshness & Storage",
    isVisible: true
  },
  {
    id: "FAQ-02",
    question: "Are your products cleaned and gutted?",
    answer: "Yes! All fish steaks, fillets, and prawns are thoroughly cleaned, deveined, and ready to cook directly upon opening.",
    category: "Preparation",
    isVisible: true
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "NOTIF-01",
    title: "New High Value Order #7B-9001",
    message: "Vikramaditya Verma placed an order worth ₹2,944.35",
    type: "Order",
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    read: false,
    link: "/orders"
  },
  {
    id: "NOTIF-02",
    title: "Low Stock Alert: Mud Crab & Family Combo",
    message: "Mud Crab stock is down to 6 units. Please create purchase order with Coastline Fisheries.",
    type: "LowStock",
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    read: false,
    link: "/inventory"
  },
  {
    id: "NOTIF-03",
    title: "Daily GST Tax Summary Generated",
    message: "Today's collected GST tax: ₹482.20 ready for filing audit.",
    type: "System",
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    read: true,
    link: "/reports"
  }
];

export const DEFAULT_SETTINGS: AppSettings = {
  companyName: "Fresh Catch Admin Portal",
  companyLogo: "/fresh-catch-logo.webp",
  gstNumber: "33AAACF7777S1Z3",
  businessAddress: "Parangipettai Fishing Port, Parangipettai, Cuddalore, Tamil Nadu 608502",
  phone: "+91 91280 12005",
  email: "freshcatcheafood@gmail.com",
  businessHours: "05:00 AM - 09:00 PM (Mon-Sun)",
  shippingCharge: 50,
  freeShippingThreshold: 999,
  taxPercent: 5,
  razorpayEnabled: true,
  stripeEnabled: true,
  upiEnabled: true,
  codEnabled: true,
  autoLowStockNotify: true,
  themeMode: "light",
  smsApiConfigured: true,
  emailApiConfigured: true
};

export const ANALYTICS_DAILY_SALES = [
  { date: "Jul 25", revenue: 42500, orders: 38, profit: 12800 },
  { date: "Jul 26", revenue: 51200, orders: 44, profit: 15400 },
  { date: "Jul 27", revenue: 68900, orders: 58, profit: 21100 },
  { date: "Jul 28", revenue: 61000, orders: 52, profit: 18500 },
  { date: "Jul 29", revenue: 74200, orders: 63, profit: 23200 },
  { date: "Jul 30", revenue: 89500, orders: 76, profit: 28400 },
  { date: "Jul 31", revenue: 95400, orders: 82, profit: 31200 }
];

export const CATEGORY_SALES_PIE = [
  { name: "Fish", value: 50, color: "#E7180B" },
  { name: "Prawns", value: 30, color: "#2563EB" },
  { name: "Crab & Lobster", value: 12, color: "#F59E0B" },
  { name: "Dry Fish", value: 8, color: "#8B5CF6" }
];

export const PAYMENT_METHOD_STATS = [
  { name: "Razorpay", count: 485, amount: 542000 },
  { name: "UPI (GPay/PhonePe)", count: 620, amount: 680000 },
  { name: "Cash on Delivery", count: 210, amount: 215000 },
  { name: "Stripe / Cards", count: 140, amount: 195000 }
];

export const DEFAULT_SUPERVISORS: import('../types').Supervisor[] = [
  {
    id: "SUP-7B-101",
    name: "Arun Kumar",
    email: "arun.kumar@freshcatch.com",
    phone: "+91 98401 23456",
    shift: "Harbor & Cold Storage Shift (06:00 AM - 02:00 PM)",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    pinCode: "1234",
    createdDate: "2026-01-15",
    permissions: ['dashboard', 'products', 'categories', 'inventory', 'suppliers']
  },
  {
    id: "SUP-7B-102",
    name: "Priya Nair",
    email: "priya.nair@freshcatch.com",
    phone: "+91 98402 34567",
    shift: "Order Processing & Dispatch Shift (09:00 AM - 05:00 PM)",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    pinCode: "5678",
    createdDate: "2026-02-01",
    permissions: ['dashboard', 'orders', 'customers', 'notifications', 'reviews']
  },
  {
    id: "SUP-7B-103",
    name: "Karthik V",
    email: "karthik.v@freshcatch.com",
    phone: "+91 98403 45678",
    shift: "Night Receiving & Quality Audit (04:00 PM - 12:00 AM)",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
    pinCode: "9012",
    createdDate: "2026-03-10",
    permissions: ['dashboard', 'products', 'inventory', 'reports']
  }
];

export const SEAFOOD_RECIPES: import('../types').SeafoodRecipe[] = [
  {
    id: "REC-01",
    title: "Chettinad Spicy Seer Fish Curry (Meen Kuzhambu)",
    titleTa: "செட்டிநாடு காரசார மீன் குழம்பு",
    description: "Authentic coastal Tamil Nadu style spicy curry made with freshly ground shallots, tamarind, and aromatic Chettinad spices.",
    descriptionTa: "பாரம்பரிய செட்டிநாட்டு முறையில் காரசாரமாக தயாரிக்கப்பட்ட சுவையான மீன் குழம்பு.",
    prepTime: "15 mins",
    cookTime: "25 mins",
    servings: 4,
    difficulty: "Medium",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800",
    mainSeafoodProductId: "PROD-7B-01",
    mainSeafoodName: "Fresh Seer Fish / Surmai (Steaks)",
    ingredients: [
      "500g Fresh Seer Fish (Steaks)",
      "15 Small Shallots (Sambar Onions)",
      "1 Large Tomato, chopped",
      "Lemon size Tamarind (soaked in warm water)",
      "2 tbsp Chettinad Fish Curry Powder",
      "1 tsp Mustard seeds, Fenugreek & Curry leaves",
      "3 tbsp Cold-pressed Sesame / Gingelly oil"
    ],
    instructions: [
      "Wash Seer Fish steaks with turmeric and salt gently.",
      "In a traditional clay pot, heat gingelly oil, temper mustard seeds, fenugreek, and curry leaves.",
      "Saute shallots until golden brown, add tomatoes and cook until soft.",
      "Pour extracted tamarind water, Chettinad masala, and salt. Bring to a rolling boil.",
      "Gently place the Seer fish steaks into the boiling curry. Simmer on low flame for 8-10 minutes.",
      "Garnish with coriander and serve hot with steamed rice!"
    ],
    tags: ["Chettinad", "Spicy", "Curry", "Seer Fish", "Traditional"]
  },
  {
    id: "REC-02",
    title: "Garlic Butter Jumbo Tiger Prawn Fry",
    titleTa: "பூண்டு வெண்ணெய் டைகர் இறால் வறுவல்",
    description: "Juicy jumbo tiger prawns tossed in golden melted butter, crispy minced garlic, fresh parsley, and cracked black pepper.",
    descriptionTa: "மணம் கமழும் பூண்டு, வெண்ணெய் மற்றும் நறுமணப் பொருட்களுடன் பொரித்த இறால்.",
    prepTime: "10 mins",
    cookTime: "12 mins",
    servings: 3,
    difficulty: "Easy",
    image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&q=80&w=800",
    mainSeafoodProductId: "PROD-7B-02",
    mainSeafoodName: "Jumbo Black Tiger Prawns",
    ingredients: [
      "500g Jumbo Black Tiger Prawns (Cleaned)",
      "3 tbsp Unsalted Butter",
      "8 cloves Garlic, finely minced",
      "1 tsp Crushed Red Chili Flakes",
      "1 tsp Freshly ground Black Pepper",
      "1 tbsp Fresh Lemon Juice",
      "Chopped Fresh Parsley"
    ],
    instructions: [
      "Pat cleaned tiger prawns dry with paper towels.",
      "Melt 2 tbsp butter in a wide skillet over medium-high heat.",
      "Add minced garlic and chili flakes; saute for 1 minute until fragrant.",
      "Add prawns in a single layer. Fry for 2 minutes each side until pink and opaque.",
      "Stir in remaining butter, lemon juice, pepper, and fresh parsley. Toss well and serve warm!"
    ],
    tags: ["Quick & Easy", "Butter Garlic", "Prawns", "Starter"]
  },
  {
    id: "REC-03",
    title: "Coastal Malabar Crab Roast (Nandu Varuval)",
    titleTa: "மலபார் நண்டு வறுவல்",
    description: "Rich, semi-dry succulent mud crab roast packed with roasted coconut paste, fennel, garlic, and fresh curry leaves.",
    descriptionTa: "தேங்காய் மற்றும் காரசார மசாலாவுடன் சமைக்கப்பட்ட மலபார் பாணி நண்டு வறுவல்.",
    prepTime: "20 mins",
    cookTime: "30 mins",
    servings: 4,
    difficulty: "Chef Special",
    image: "https://images.unsplash.com/photo-1559742811-822863c46f83?auto=format&fit=crop&q=80&w=800",
    mainSeafoodProductId: "PROD-7B-03",
    mainSeafoodName: "Live Mud Crab",
    ingredients: [
      "1 kg Live Mud Crab (Cleaned & Cracked)",
      "1/2 cup Roasted Grated Coconut",
      "2 Onions, sliced thin",
      "1 tbsp Ginger-Garlic paste",
      "2 tbsp Roasted Malabar Crab Masala",
      "Curry leaves & Coconut Oil"
    ],
    instructions: [
      "Grind roasted coconut, fennel, and black pepper into a smooth paste.",
      "Heat coconut oil in a pan, saute sliced onions and ginger-garlic paste.",
      "Add tomatoes, Malabar spices, and ground coconut paste; cook until oil separates.",
      "Add cleaned mud crab pieces and 1/2 cup warm water. Cover and cook for 15 minutes.",
      "Open lid and roast on high flame until gravy clings tightly to the crab shells!"
    ],
    tags: ["Malabar", "Crab", "Seafood Roast", "Chef Special"]
  }
];

export const SYSTEM_AUDIT_LOGS = [
  {
    id: "LOG-101",
    timestamp: "2026-07-31 09:30:15",
    actor: "Master Manager (Rajesh Sharma)",
    action: "Updated Supervisor Permission",
    details: "Granted 'Inventory' and 'Suppliers' modules to Supervisor Arun Kumar",
    ipAddress: "192.168.1.45",
    severity: "Info"
  },
  {
    id: "LOG-102",
    timestamp: "2026-07-31 08:15:22",
    actor: "Supervisor Priya Nair",
    action: "Dispatched Order #7B-9002",
    details: "Assigned Arun (Express Rider #12) to cold-chain delivery",
    ipAddress: "192.168.1.88",
    severity: "Info"
  },
  {
    id: "LOG-103",
    timestamp: "2026-07-30 18:45:10",
    actor: "System Security Guard",
    action: "Blocked Fraudulent Customer Account",
    details: "Blocked CUST-004 (Suresh Pillai) due to repeated COD door refusal",
    ipAddress: "System Automated",
    severity: "Warning"
  }
];


