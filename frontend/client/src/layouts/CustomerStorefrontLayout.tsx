import React, { useState } from 'react';
import { CustomerHeader } from '@client/components/CustomerHeader';
import { CustomerFooter } from '@client/components/CustomerFooter';
import { CustomerCartDrawer } from '@client/components/CustomerCartDrawer';
import { CustomerProductDetailModal } from '@client/components/CustomerProductDetailModal';
import { CustomerOrderSuccessModal } from '@client/components/CustomerOrderSuccessModal';

import { CustomerHomeView } from '@client/features/home/CustomerHomeView';
import { CustomerShopView } from '@client/features/shop/CustomerShopView';
import { CustomerCategoriesView } from '@client/features/shop/CustomerCategoriesView';
import { CustomerOffersView } from '@client/features/offers/CustomerOffersView';
import { CustomerRecipesView } from '@client/features/products/CustomerRecipesView';
import { CustomerAboutView } from '@client/features/home/CustomerAboutView';
import { CustomerContactView } from '@client/features/home/CustomerContactView';
import { CustomerCheckoutView } from '@client/features/checkout/CustomerCheckoutView';
import { CustomerOrderTrackingView } from '@client/features/tracking/CustomerOrderTrackingView';
import { CustomerProfileView } from '@client/features/profile/CustomerProfileView';
import { CustomerWishlistView } from '@client/features/wishlist/CustomerWishlistView';
import { LoginView } from '@client/features/profile/LoginView';

import { useCustomer } from '@client/hooks/CustomerContext';
import { useAuth } from '@client/hooks/AuthContext';
import { Order } from '@fresh-catch/shared/types';

interface CustomerStorefrontLayoutProps {
  onSwitchToAdmin?: () => void;
}

export const CustomerStorefrontLayout: React.FC<CustomerStorefrontLayoutProps> = ({ onSwitchToAdmin }) => {
  const { activeTab, setActiveTab } = useCustomer();
  const { isAuthenticated } = useAuth();
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [activeTab]);

  const handleOrderSuccess = (order: Order) => {
    setCompletedOrder(order);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-[#172B24] dark:text-slate-100 flex flex-col font-sans transition-colors duration-300">
      
      {/* Customer Top Header Bar */}
      <CustomerHeader onSwitchToAdmin={onSwitchToAdmin} />

      {/* Main Content View Switcher */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'home' && <CustomerHomeView />}
        {activeTab === 'shop' && <CustomerShopView />}
        {activeTab === 'categories' && <CustomerCategoriesView />}
        {activeTab === 'offers' && <CustomerShopView />}
        {activeTab === 'recipes' && <CustomerShopView />}
        {activeTab === 'about' && <CustomerAboutView />}
        {activeTab === 'contact' && <CustomerContactView />}
        {activeTab === 'checkout' && <CustomerCheckoutView onOrderSuccess={handleOrderSuccess} />}
        {activeTab === 'orders' && (
          isAuthenticated ? (
            <CustomerOrderTrackingView />
          ) : (
            <LoginView onSwitchToCustomer={() => setActiveTab('home')} />
          )
        )}
        {activeTab === 'profile' && (
          isAuthenticated ? (
            <CustomerProfileView />
          ) : (
            <LoginView onSwitchToCustomer={() => setActiveTab('home')} />
          )
        )}
        {activeTab === 'login' && (
          isAuthenticated ? (
            <CustomerProfileView />
          ) : (
            <LoginView onSwitchToCustomer={() => setActiveTab('home')} />
          )
        )}
        {activeTab === 'wishlist' && <CustomerWishlistView />}
      </main>

      {/* Cart Drawer */}
      <CustomerCartDrawer />

      {/* Quick View Modal */}
      <CustomerProductDetailModal />

      {/* Order Completion Success Dialog */}
      <CustomerOrderSuccessModal 
        order={completedOrder} 
        onClose={() => setCompletedOrder(null)} 
      />

      {/* Customer Footer */}
      <CustomerFooter />

    </div>
  );
};
