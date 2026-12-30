import React from 'react';
import { 
  X, 
  Trash2, 
  ShoppingBag, 
  ArrowRight, 
  Truck, 
  MapPin,
  Compass,
  ShieldCheck, 
  Scissors, 
  Zap, 
  CheckCircle2,
  Tag
} from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';
import { getGPSLocation, calculateHaversineDistance } from '@fresh-catch/api-client/locationService';
import { CouponApplySection } from '@client/components/CouponApplySection';

export const CustomerCartDrawer: React.FC = () => {
  const { 
    isCartOpen, 
    setIsCartOpen, 
    cart, 
    removeFromCart, 
    updateCartQuantity, 
    cartSubtotal, 
    deliveryDistanceKm,
    setDeliveryDistanceKm,
    deliveryOption,
    setDeliveryOption,
    appliedCoupon,
    setActiveTab, 
    clearCart 
  } = useCustomer();

  if (!isCartOpen) return null;

  // Delivery calculation: ₹0 for self pickup, ₹10/KM for home delivery
  const shippingFee = (cartSubtotal === 0 || deliveryOption === 'pickup') ? 0 : deliveryDistanceKm * 10;
  
  let discountAmount = 0;
  if (appliedCoupon && cartSubtotal >= (appliedCoupon.minOrderValue || 0)) {
    if (appliedCoupon.type === 'Percentage') {
      discountAmount = Math.round((cartSubtotal * appliedCoupon.value) / 100);
      if (appliedCoupon.maxDiscount && discountAmount > appliedCoupon.maxDiscount) {
        discountAmount = appliedCoupon.maxDiscount;
      }
    } else if (appliedCoupon.type === 'Flat') {
      discountAmount = appliedCoupon.value;
    } else if (appliedCoupon.type === 'Free Shipping') {
      discountAmount = shippingFee;
    }
  }

  const grandTotal = Math.max(0, cartSubtotal + shippingFee - discountAmount);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs animate-fadeIn overflow-hidden">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md h-screen max-h-screen flex flex-col justify-between shadow-2xl border-l border-slate-200 dark:border-slate-800 animate-slideLeft overflow-hidden">
        
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#15803D] text-white flex items-center justify-center font-bold">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white leading-tight">Your Fresh Seafood Cart</h3>
              <p className="text-[11px] text-slate-400">{cart.length} item(s) selected</p>
            </div>
          </div>

          <button 
            onClick={() => setIsCartOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Delivery Charge Info Bar */}
        <div className="bg-gradient-to-r from-emerald-900/10 to-emerald-900/10 dark:from-emerald-950/40 dark:to-emerald-950/40 p-3 px-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-200">
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#15803D]" />
              <span>Express Delivery: ₹10 per KM</span>
            </span>
            <span className="font-extrabold text-[#15803D]">Parangipettai Hub</span>
          </div>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 bg-emerald-50 dark:bg-slate-800 text-[#15803D] rounded-full flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h4 className="font-extrabold text-slate-900 dark:text-white text-base">Your Cart is Empty</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Explore our wild-caught Seer Fish, Tiger Prawns, and Mud Crabs straight from daily harbor catches!
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setActiveTab('shop');
                }}
                className="mt-2 px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-bold shadow-md shadow-[#15803D]/20 cursor-pointer"
              >
                Start Shopping Seafood
              </button>
            </div>
          ) : (
            cart.map(item => (
              <div 
                key={item.id}
                className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 space-y-2"
              >
                <div className="flex items-center gap-3">
                  <img 
                    src={item.product.images[0]} 
                    alt={item.product.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate">{item.product.name}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Net Weight: {item.selectedWeight}</p>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Quantity & Item Total */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-xs">
                  <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-800">
                    <button 
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="px-2.5 py-0.5 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-2.5 font-extrabold text-slate-900 dark:text-white text-xs">{item.quantity}</span>
                    <button 
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="px-2.5 py-0.5 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <span className="font-black text-slate-900 dark:text-white">
                    ₹{item.totalPrice.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer & Checkout Summary */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 shrink-0 max-h-[60vh] overflow-y-auto">
            
            {/* Delivery Option Toggle */}
            <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Choose Fulfillment Option:</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryOption('delivery')}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                    deliveryOption === 'delivery'
                      ? 'bg-[#15803D] text-white border-[#15803D] shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Home Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryOption('pickup')}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                    deliveryOption === 'pickup'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Self Pickup (FREE)</span>
                </button>
              </div>

              {deliveryOption === 'delivery' ? (
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                      <span>Parangipettai Harbour Distance:</span>
                    </span>
                    <span className="font-black text-[#15803D] bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                      {deliveryDistanceKm} KM (₹{shippingFee})
                    </span>
                  </div>

                  <div className="bg-slate-100 dark:bg-slate-900 p-2.5 rounded-xl flex items-center justify-between text-xs gap-2">
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">
                      <p className="font-bold">📍 Google Maps Auto Route</p>
                      <p className="text-[10px] text-slate-400">Rate: ₹10/KM from Parangipettai Harbour Hub</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const gps = await getGPSLocation();
                          const dist = calculateHaversineDistance(gps.lat, gps.lng);
                          setDeliveryDistanceKm(dist);
                        } catch (e: any) {
                          alert(e.message || 'Could not fetch GPS location.');
                        }
                      }}
                      className="px-2.5 py-1.5 bg-[#15803D] text-white rounded-lg font-bold text-[11px] hover:bg-[#14532D] transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Auto-Detect GPS</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>Collect from Parangipettai Harbour Hub (Gate No. 3) - No Delivery Fee!</span>
                </div>
              )}
            </div>

            {/* Coupon & Offer Code Selector */}
            <CouponApplySection compact />

            {/* Price Calculations */}
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900 dark:text-white">₹{cartSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>{deliveryOption === 'pickup' ? 'Fulfillment (Store Pickup)' : `Delivery Charge (₹10/KM × ${deliveryDistanceKm} KM)`}</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {deliveryOption === 'pickup' ? <strong className="text-emerald-600">FREE</strong> : `₹${shippingFee}`}
                </span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" />
                    Offer Applied ({appliedCoupon.code})
                  </span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
                <span>Total Payable</span>
                <span className="text-[#15803D]">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={() => {
                setIsCartOpen(false);
                setActiveTab('checkout');
              }}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#15803D] to-[#14532D] hover:opacity-95 text-white font-black text-xs shadow-lg shadow-[#15803D]/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
