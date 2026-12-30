import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  Product, 
  Category,
  CustomerCartItem, 
  SeafoodCutPreference, 
  StorefrontLanguage, 
  Coupon, 
  FlashSaleOffer,
  Order,
  HomeLayoutSettings,
  HomeSectionId
} from '@fresh-catch/shared/types';
import { apiService } from '@fresh-catch/api-client/apiService';
import { useNotifications } from '@client/hooks/NotificationContext';

export const DEFAULT_FLASH_SALE_OFFER: FlashSaleOffer = {
  badge: "TODAY'S HARBOR FLASH SALE",
  title: "Fresh Seer Fish & Jumbo Tiger Prawns Up To 25% OFF!",
  subtitle: "Direct morning catch from Parangipettai Harbour. Price increases once daily quota sells out.",
  isActive: true,
  hours: 1,
  minutes: 48,
  seconds: 22,
  discountPercentage: 25
};

export const DEFAULT_HOME_LAYOUT_SETTINGS: HomeLayoutSettings = {
  primaryFirstDisplay: 'fresh_catch',
  sectionOrder: ['categories', 'flash_sale', 'fresh_catch', 'most_ordered', 'harbor_promise'],
  sections: {
    categories: {
      badge: "FRESH SELECTION",
      title: "Seafood Categories",
      subtitle: "Explore fresh fish, crabs, prawns and squid by category",
      isVisible: true,
      itemLimit: 6,
    },
    flash_sale: {
      badge: "TODAY'S HARBOR FLASH SALE",
      title: "Today's Catch Flash Sale Banner",
      subtitle: "Limited time countdown offer with realtime timer",
      isVisible: true,
      itemLimit: 1,
    },
    fresh_catch: {
      badge: "DIRECT FROM PARANGIPETTAI HARBOUR",
      title: "Fresh Catch Today",
      subtitle: "Morning boat harvest stored at 0-4°C and tested 100% chemical-free",
      isVisible: true,
      itemLimit: 4,
    },
    most_ordered: {
      badge: "POPULAR & TOP RATED",
      title: "Most Ordered Seafood",
      subtitle: "Customer favorites, bestseller steaks and jumbo prawns",
      isVisible: true,
      itemLimit: 4,
    },
    harbor_promise: {
      badge: "PARANGIPETTAI HARBOUR DIRECT",
      title: "Our Fresh Seafood Guarantee",
      subtitle: "Direct morning boats, 0% chemicals, ₹10/km express delivery",
      isVisible: true,
      itemLimit: 3,
    },
  },
};

interface CustomerContextType {
  viewMode: 'customer' | 'admin';
  setViewMode: (mode: 'customer' | 'admin') => void;
  language: StorefrontLanguage;
  setLanguage: (lang: StorefrontLanguage) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;
  selectedFreshness: string;
  setSelectedFreshness: (freshness: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  products: Product[];
  categories: Category[];
  coupons: Coupon[];
  refreshData: () => Promise<void>;

  flashSaleOffer: FlashSaleOffer;
  updateFlashSaleOffer: (offer: FlashSaleOffer) => void;

  homeLayout: HomeLayoutSettings;
  updateHomeLayout: (layout: HomeLayoutSettings) => void;
  setPrimaryFirstDisplay: (first: 'fresh_catch' | 'most_ordered') => void;
  reorderHomeSections: (newOrder: HomeSectionId[]) => void;
  toggleSectionVisibility: (sectionId: HomeSectionId, isVisible: boolean) => void;

  cart: CustomerCartItem[];
  addToCart: (product: Product, weightStr?: string, weightKg?: number, qty?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, qty: number) => void;
  clearCart: () => void;
  cartTotalCount: number;
  cartSubtotal: number;

  deliveryDistanceKm: number;
  setDeliveryDistanceKm: (km: number) => void;
  deliveryOption: 'delivery' | 'pickup';
  setDeliveryOption: (option: 'delivery' | 'pickup') => void;
  
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  
  appliedCoupon: Coupon | null;
  setAppliedCoupon: (coupon: Coupon | null) => void;
  
  customerOrders: Order[];
  placeCustomerOrder: (orderData: Partial<Order>) => Promise<Order>;
  
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export const CustomerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [viewMode, setViewMode] = useState<'customer' | 'admin'>('customer');
  const [language, setLanguage] = useState<StorefrontLanguage>('en');
  const [activeTab, setActiveTabState] = useState<string>('home');
  const [selectedCategory, setSelectedCategoryState] = useState<string | null>(null);
  const [selectedFreshness, setSelectedFreshness] = useState<string>('All');

  const setActiveTab = useCallback((tab: string) => {
    setActiveTabState(tab);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const setSelectedCategory = useCallback((cat: string | null) => {
    setSelectedCategoryState(cat);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deliveryDistanceKm, setDeliveryDistanceKm] = useState<number>(5);
  const [deliveryOption, setDeliveryOption] = useState<'delivery' | 'pickup'>('delivery');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);

  const [cart, setCart] = useState<CustomerCartItem[]>(() => {
    try {
      const saved = localStorage.getItem('fc_customer_cart') || localStorage.getItem('7b_customer_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fc_customer_wishlist') || localStorage.getItem('7b_customer_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  
  const [flashSaleOffer, setFlashSaleOfferState] = useState<FlashSaleOffer>(() => {
    try {
      const saved = localStorage.getItem('fc_flash_sale_offer') || localStorage.getItem('7b_flash_sale_offer');
      return saved ? JSON.parse(saved) : DEFAULT_FLASH_SALE_OFFER;
    } catch {
      return DEFAULT_FLASH_SALE_OFFER;
    }
  });

  const updateFlashSaleOffer = (offer: FlashSaleOffer) => {
    setFlashSaleOfferState(offer);
    try {
      localStorage.setItem('fc_flash_sale_offer', JSON.stringify(offer));
    } catch (e) {
      console.error(e);
    }
  };

  const [homeLayout, setHomeLayoutState] = useState<HomeLayoutSettings>(() => {
    try {
      const saved = localStorage.getItem('fc_home_layout_settings') || localStorage.getItem('7b_home_layout_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_HOME_LAYOUT_SETTINGS,
          ...parsed,
          sections: {
            ...DEFAULT_HOME_LAYOUT_SETTINGS.sections,
            ...(parsed.sections || {})
          }
        };
      }
      return DEFAULT_HOME_LAYOUT_SETTINGS;
    } catch {
      return DEFAULT_HOME_LAYOUT_SETTINGS;
    }
  });

  const updateHomeLayout = (layout: HomeLayoutSettings) => {
    setHomeLayoutState(layout);
    try {
      localStorage.setItem('fc_home_layout_settings', JSON.stringify(layout));
    } catch (e) {
      console.error(e);
    }
  };

  const setPrimaryFirstDisplay = (first: 'fresh_catch' | 'most_ordered') => {
    setHomeLayoutState(prev => {
      let newOrder = [...prev.sectionOrder];
      // Filter out fresh_catch and most_ordered
      const freshIndex = newOrder.indexOf('fresh_catch');
      const mostIndex = newOrder.indexOf('most_ordered');
      
      if (freshIndex !== -1 && mostIndex !== -1) {
        const minIndex = Math.min(freshIndex, mostIndex);
        newOrder = newOrder.filter(id => id !== 'fresh_catch' && id !== 'most_ordered');
        if (first === 'fresh_catch') {
          newOrder.splice(minIndex, 0, 'fresh_catch', 'most_ordered');
        } else {
          newOrder.splice(minIndex, 0, 'most_ordered', 'fresh_catch');
        }
      }

      const updated: HomeLayoutSettings = {
        ...prev,
        primaryFirstDisplay: first,
        sectionOrder: newOrder
      };
      try {
        localStorage.setItem('fc_home_layout_settings', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const reorderHomeSections = (newOrder: HomeSectionId[]) => {
    setHomeLayoutState(prev => {
      const freshIndex = newOrder.indexOf('fresh_catch');
      const mostIndex = newOrder.indexOf('most_ordered');
      let primaryFirst: 'fresh_catch' | 'most_ordered' = prev.primaryFirstDisplay;
      if (freshIndex !== -1 && mostIndex !== -1) {
        primaryFirst = freshIndex < mostIndex ? 'fresh_catch' : 'most_ordered';
      }

      const updated: HomeLayoutSettings = {
        ...prev,
        primaryFirstDisplay: primaryFirst,
        sectionOrder: newOrder
      };
      try {
        localStorage.setItem('fc_home_layout_settings', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const toggleSectionVisibility = (sectionId: HomeSectionId, isVisible: boolean) => {
    setHomeLayoutState(prev => {
      const updated: HomeLayoutSettings = {
        ...prev,
        sections: {
          ...prev.sections,
          [sectionId]: {
            ...prev.sections[sectionId],
            isVisible
          }
        }
      };
      try {
        localStorage.setItem('fc_home_layout_settings', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    try {
      const saved = sessionStorage.getItem('fc_applied_coupon') || sessionStorage.getItem('7b_applied_coupon');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        sessionStorage.setItem('fc_applied_coupon', JSON.stringify(appliedCoupon));
      } else {
        sessionStorage.removeItem('fc_applied_coupon');
      }
    } catch (e) {
      console.error(e);
    }
  }, [appliedCoupon]);

  const { addToast } = useNotifications();

  // Fetch live database data from REST API (skip protected /orders call for guests)
  const refreshData = useCallback(async () => {
    try {
      const [prods, cats, coups] = await Promise.all([
        apiService.getProducts(),
        apiService.getCategories(),
        apiService.getCoupons(),
      ]);
      setProducts(prods || []);
      setCategories(cats || []);
      setCoupons(coups || []);
      if (apiService.getAccessToken()) {
        const ords = await apiService.getOrders();
        setCustomerOrders(ords || []);
      } else {
        setCustomerOrders([]);
      }
    } catch (err) {
      console.error('Failed to sync Customer view with backend database:', err);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Save cart to local storage
  useEffect(() => {
    localStorage.setItem('fc_customer_cart', JSON.stringify(cart));
  }, [cart]);

  // Save wishlist to local storage
  useEffect(() => {
    localStorage.setItem('fc_customer_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = (
    product: Product, 
    weightStr: string = '1 kg', 
    weightKg: number = 1, 
    qty: number = 1
  ) => {
    const existingIndex = cart.findIndex(
      item => item.product.id === product.id && item.selectedWeight === weightStr
    );

    if (existingIndex > -1) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += qty;
      newCart[existingIndex].totalPrice = newCart[existingIndex].quantity * newCart[existingIndex].unitPrice;
      setCart(newCart);
    } else {
      const unitPrice = Math.round(product.sellingPrice * weightKg);
      const newItem: CustomerCartItem = {
        id: `cart-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        product,
        cutPreference: 'Curry Cut (Medium Pieces)',
        selectedWeight: weightStr,
        weightInKg: weightKg,
        quantity: qty,
        unitPrice,
        totalPrice: unitPrice * qty,
      };
      setCart(prev => [...prev, newItem]);
    }

    addToast(`Added ${product.name} to Cart 🦀`, 'success');
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.id !== cartItemId));
    addToast('Item removed from cart', 'info');
  };

  const updateCartQuantity = (cartItemId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.id === cartItemId) {
        return {
          ...item,
          quantity: qty,
          totalPrice: qty * item.unitPrice
        };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => {
      if (prev.includes(productId)) {
        addToast('Removed from Wishlist', 'info');
        return prev.filter(id => id !== productId);
      } else {
        addToast('Saved to your Wishlist ❤️', 'success');
        return [...prev, productId];
      }
    });
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const cartTotalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);

  const placeCustomerOrder = async (orderData: Partial<Order>): Promise<Order> => {
    const res = await apiService.createOrder(orderData);
    setCustomerOrders(prev => [res.order, ...prev]);
    clearCart();
    setAppliedCoupon(null);
    await refreshData();
    return res.order;
  };

  return (
    <CustomerContext.Provider
      value={{
        viewMode,
        setViewMode,
        language,
        setLanguage,
        activeTab,
        setActiveTab,
        selectedCategory,
        setSelectedCategory,
        selectedFreshness,
        setSelectedFreshness,
        searchQuery,
        setSearchQuery,
        products,
        categories,
        coupons,
        refreshData,
        flashSaleOffer,
        updateFlashSaleOffer,
        homeLayout,
        updateHomeLayout,
        setPrimaryFirstDisplay,
        reorderHomeSections,
        toggleSectionVisibility,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotalCount,
        cartSubtotal,
        deliveryDistanceKm,
        setDeliveryDistanceKm,
        deliveryOption,
        setDeliveryOption,
        wishlist,
        toggleWishlist,
        isWishlisted,
        quickViewProduct,
        setQuickViewProduct,
        appliedCoupon,
        setAppliedCoupon,
        customerOrders,
        placeCustomerOrder,
        isCartOpen,
        setIsCartOpen
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomer = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomer must be used within a CustomerProvider');
  }
  return context;
};
