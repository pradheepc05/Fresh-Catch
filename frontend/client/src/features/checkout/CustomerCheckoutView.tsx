import React, { useState } from 'react';
import { 
  CheckCircle2, 
  CreditCard, 
  Truck, 
  Clock, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  ShieldCheck, 
  ShoppingBag, 
  ArrowLeft, 
  Sparkles,
  QrCode,
  Compass,
  Navigation,
  Tag
} from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';
import { useAuth } from '@client/hooks/AuthContext';
import { PaymentMethod, Order } from '@fresh-catch/shared/types';
import { getGPSLocation, calculateHaversineDistance, calculateDistanceByPincode } from '@fresh-catch/api-client/locationService';
import { CouponApplySection } from '@client/components/CouponApplySection';

interface CheckoutViewProps {
  onOrderSuccess: (order: Order) => void;
}

export const CustomerCheckoutView: React.FC<CheckoutViewProps> = ({ onOrderSuccess }) => {
  const { 
    cart, 
    cartSubtotal, 
    deliveryDistanceKm,
    setDeliveryDistanceKm,
    deliveryOption,
    setDeliveryOption,
    appliedCoupon, 
    placeCustomerOrder, 
    setActiveTab 
  } = useCustomer();

  const { isAuthenticated, user } = useAuth();

  const [customerName, setCustomerName] = useState(() => user ? user.name : 'Anand Raj');
  const [customerPhone, setCustomerPhone] = useState(() => user ? (user.phone || '+91 98401 22233') : '+91 98401 22233');
  const [customerEmail, setCustomerEmail] = useState(() => user ? user.email : 'anand.raj@gmail.com');
  const [streetAddress, setStreetAddress] = useState('Door No. 14, Beach Road, Parangipettai Harbour');
  const [city, setCity] = useState('Chennai');
  const [pincode, setPincode] = useState('600013');

  const [deliverySlot, setDeliverySlot] = useState('Morning Catch Slot (07:00 AM - 09:00 AM)');
  const [specialInstructions, setSpecialInstructions] = useState('Please pack extra gel ice inside the box');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Razorpay');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);

  const handlePincodeChange = (val: string) => {
    setPincode(val);
    const autoDist = calculateDistanceByPincode(val);
    if (autoDist) {
      setDeliveryDistanceKm(autoDist);
    }
  };

  const handleDetectGPS = async () => {
    setIsDetectingGps(true);
    try {
      const gps = await getGPSLocation();
      const dist = calculateHaversineDistance(gps.lat, gps.lng);
      setDeliveryDistanceKm(dist);
      if (!city) setCity('Chennai');
    } catch (err: any) {
      alert(err.message || 'GPS location detection failed.');
    } finally {
      setIsDetectingGps(false);
    }
  };

  const gstAmount = 0;
  const shippingFee = deliveryOption === 'pickup' ? 0 : deliveryDistanceKm * 10;
  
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

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsSubmitting(true);

    try {
      const orderData: Partial<Order> = {
        customerName,
        customerPhone,
        customerEmail,
        shippingAddress: `${streetAddress}, ${city} - ${pincode}`,
        items: cart.map(item => ({
          productId: item.product.id,
          name: `${item.product.name} - ${item.selectedWeight}`,
          price: item.unitPrice,
          quantity: item.quantity,
          unit: item.product.unit,
          image: item.product.images[0]
        })),
        totalAmount: cartSubtotal,
        taxAmount: 0,
        deliveryFee: shippingFee,
        discountAmount,
        grandTotal,
        paymentMethod,
        notes: `Type: ${deliveryOption === 'pickup' ? 'Self Pickup at Parangipettai Outlet' : `Home Delivery (${deliveryDistanceKm} KM)`}. Slot: ${deliverySlot}. Instructions: ${specialInstructions}`
      };

      const newOrder = await placeCustomerOrder(orderData);
      setIsSubmitting(false);
      onOrderSuccess(newOrder);
    } catch (err) {
      setIsSubmitting(false);
      alert('Failed to place order. Please try again.');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="w-16 h-16 bg-emerald-50 text-[#15803D] rounded-full flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">Your Cart is Empty</h3>
        <p className="text-xs text-slate-400">Please add seafood to your cart before proceeding to checkout.</p>
        <button 
          onClick={() => setActiveTab('shop')}
          className="px-6 py-3 rounded-2xl bg-[#15803D] text-white text-xs font-bold shadow-lg"
        >
          Go to Seafood Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 animate-fadeIn">
      
      {/* Checkout Top Navigation */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => setActiveTab('shop')}
          className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#15803D] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Continue Shopping</span>
        </button>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Express Cold-Chain Checkout</h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Form Controls Left */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Step 1: Customer Contact */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-4 shadow-xs">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <User className="w-5 h-5 text-[#15803D]" />
              <span>1. Customer & Contact Info</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={customerName} 
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Mobile Phone (For WhatsApp Track)</label>
                <input 
                  type="tel" 
                  required
                  value={customerPhone} 
                  onChange={e => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address (For Invoice)</label>
                <input 
                  type="email" 
                  required
                  value={customerEmail} 
                  onChange={e => setCustomerEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Shipping Address & Delivery Slot */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-4 shadow-xs">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#15803D]" />
              <span>2. Delivery Address & Slot</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Street Address / House No.</label>
                <textarea 
                  rows={2}
                  required
                  value={streetAddress} 
                  onChange={e => setStreetAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">City</label>
                  <input 
                    type="text" 
                    required
                    value={city} 
                    onChange={e => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Pincode</label>
                  <input 
                    type="text" 
                    required
                    value={pincode} 
                    onChange={e => handlePincodeChange(e.target.value)}
                    placeholder="e.g. 600013"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              {/* GPS Location Auto Detect Bar */}
              <div className="bg-emerald-50/80 dark:bg-emerald-950/40 p-3 rounded-2xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
                  <Navigation className="w-4 h-4 text-[#15803D] shrink-0" />
                  <div>
                    <p className="font-extrabold text-xs">Google Maps Live Location Sync</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Detect precise delivery distance automatically via GPS</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDetectGPS}
                  disabled={isDetectingGps}
                  className="px-3 py-2 bg-[#15803D] text-white rounded-xl font-black text-xs hover:bg-[#14532D] transition-all flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Compass className={`w-4 h-4 ${isDetectingGps ? 'animate-spin' : ''}`} />
                  <span>{isDetectingGps ? 'Locating...' : 'Detect GPS'}</span>
                </button>
              </div>

              {/* Fulfillment Method Selection */}
              <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Choose Fulfillment Option:</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryOption('delivery')}
                    className={`py-3 px-4 rounded-2xl text-xs font-black transition-all border flex items-center justify-center gap-2 cursor-pointer ${
                      deliveryOption === 'delivery'
                        ? 'bg-[#15803D] text-white border-[#15803D] shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    <span>Home Delivery</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryOption('pickup')}
                    className={`py-3 px-4 rounded-2xl text-xs font-black transition-all border flex items-center justify-center gap-2 cursor-pointer ${
                      deliveryOption === 'pickup'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Self Pickup (FREE)</span>
                  </button>
                </div>

                {deliveryOption === 'delivery' ? (
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#15803D]" />
                        <span>Google Maps Distance (Parangipettai Harbour → Destination):</span>
                      </span>
                      <span className="font-black text-[#15803D] bg-emerald-50 dark:bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 text-xs">
                        {deliveryDistanceKm} KM (₹{shippingFee})
                      </span>
                    </div>

                    <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                      <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                        <span>Route Origin: Parangipettai Harbour Hub (Gate 3)</span>
                        <span className="text-[#15803D] text-[11px]">Auto Computed</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Cold-chain delivery charge: ₹10 per KM • Calculated automatically via Google Maps GPS coordinates & Pincode.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 bg-emerald-50/80 dark:bg-emerald-950/40 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-black text-emerald-800 dark:text-emerald-300">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Parangipettai Fishing Port Outlet (Store Pickup)</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 pl-5">
                      Parangipettai Fishing Port, Parangipettai, Cuddalore - 608502.
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 pl-5 font-bold">
                      ⏰ Pickup Hours: 05:00 AM - 08:00 PM • Free Thermal Box Packing Included!
                    </p>
                  </div>
                )}
              </div>

              {/* Delivery Slot Selector */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                  <Clock className="w-4 h-4 text-[#15803D]" />
                  <span>Choose Cold-Chain Delivery Slot:</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    'Morning Catch Slot (07:00 AM - 09:00 AM)',
                    'Afternoon Slot (12:00 PM - 02:00 PM)',
                    'Evening Express (05:00 PM - 07:00 PM)'
                  ].map(slot => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setDeliverySlot(slot)}
                      className={`p-3 rounded-xl text-left text-xs font-bold transition-all border cursor-pointer ${
                        deliverySlot === slot
                          ? 'bg-[#15803D]/10 border-[#15803D] text-[#15803D]'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {slot.split(' (')[0]}
                      <span className="block text-[10px] text-slate-400 font-normal">{slot.split(' (')[1]?.replace(')', '')}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Payment Options */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-4 shadow-xs">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-500" />
              <span>3. Payment Options</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'Razorpay', label: 'Razorpay', badge: 'Popular' },
                { id: 'Stripe', label: 'Stripe / Cards', badge: 'Secure' },
                { id: 'UPI', label: 'UPI / GPay', badge: 'Instant' },
                { id: 'Cash on Delivery', label: 'Cash / Pay on Delivery', badge: 'COD' }
              ].map(pm => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id as PaymentMethod)}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                    paymentMethod === pm.id
                      ? 'bg-[#15803D]/10 border-[#15803D] text-[#15803D] shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="block font-black text-xs">{pm.label}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{pm.badge}</span>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Order Summary Right Panel */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-4 shadow-md sticky top-24">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-700 pb-3">
              Order Summary ({cart.length} items)
            </h3>

            {/* Cart Items List */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {cart.map(item => (
                <div key={item.id} className="flex items-center gap-3 text-xs">
                  <img src={item.product.images[0]} alt={item.product.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-900 dark:text-white truncate">{item.product.name}</h4>
                    <p className="text-[10px] text-slate-400">{item.quantity}x ({item.selectedWeight})</p>
                  </div>
                  <span className="font-black text-slate-900 dark:text-white">₹{item.totalPrice}</span>
                </div>
              ))}
            </div>

            {/* Promo Coupon / Offer Code Input & Selector */}
            <CouponApplySection />

            {/* Calculations */}
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-100 dark:border-slate-700">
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

              <div className="flex justify-between text-base font-black text-slate-900 dark:text-white pt-3 border-t border-slate-200 dark:border-slate-700">
                <span>Total Amount</span>
                <span className="text-[#15803D]">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Guarantee Badge */}
            <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>100% Quality & Freshness Refund Guarantee!</span>
            </div>

            {/* Place Order CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#15803D] to-[#14532D] text-white font-black text-sm shadow-xl shadow-[#15803D]/30 hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span>Securing Order...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Place Order • ₹{grandTotal.toLocaleString('en-IN')}</span>
                </>
              )}
            </button>
          </div>
        </div>

      </form>
    </div>
  );
};
