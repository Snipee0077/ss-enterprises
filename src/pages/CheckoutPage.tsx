import React, { useState } from 'react';
import { useRouter } from '../router/RouterContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { useNotification } from '../context/NotificationContext';
import { usePaymentSettings } from '../context/PaymentSettingsContext';
import { useProducts } from '../context/ProductContext';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { Address, PaymentMethod } from '../types';
import {
  ShieldCheck,
  CheckCircle2,
  MapPin,
  CreditCard,
  QrCode,
  Building,
  Banknote,
  Plus,
  ArrowRight,
  Package,
  Check,
  AlertCircle,
  Truck,
} from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const { navigate } = useRouter();
  const { cart, totalItems, subtotal, couponDiscountAmount, deliveryCharge, totalAmount } = useCart();
  const { user, addAddress } = useAuth();
  const { placeOrder, lastPlacedOrder, clearLastPlacedOrder } = useOrders();
  const { showToast } = useNotification();

  const { settings: paymentSettings } = usePaymentSettings();
  const { reduceStockForOrder } = useProducts();

  // Selected delivery address
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    user?.addresses.find((a) => a.isDefault)?.id || user?.addresses[0]?.id || ''
  );

  // Address form modal/toggle
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    streetAddress: '',
    landmark: '',
    city: 'Gurugram',
    state: 'Haryana',
    pincode: '122002',
    type: 'Home' as 'Home' | 'Work' | 'Other',
    isDefault: false,
  });

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('');
  const [upiTransactionRef, setUpiTransactionRef] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [cardDetails, setCardDetails] = useState({
    number: '4532 •••• •••• 8821',
    name: user?.name || 'Rahul Sharma',
    expiry: '08/29',
    cvv: '•••',
  });
  const [codCaptcha, setCodCaptcha] = useState('');
  const [generatedCaptcha] = useState(() => Math.floor(1000 + Math.random() * 9000).toString());

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<any>(null);

  // Fallback address if user had none
  const currentAddress: Address =
    user?.addresses.find((a) => a.id === selectedAddressId) ||
    user?.addresses[0] || {
      id: 'addr_fallback',
      fullName: 'Rahul Sharma',
      phone: '+91 8285175906',
      streetAddress: 'Flat 402, DLF Phase 5, Golf Course Road',
      city: 'Gurugram',
      state: 'Haryana',
      pincode: '122002',
      isDefault: true,
      type: 'Home',
    };

  const handleAddNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.fullName || !newAddr.phone || !newAddr.streetAddress || !newAddr.pincode) {
      showToast('Please fill all required address fields', 'error');
      return;
    }
    const created = await addAddress(newAddr);
    setSelectedAddressId(created.id);
    setShowNewAddressForm(false);
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const finalizeOrder = async (transactionRef?: string) => {
    reduceStockForOrder(
      cart.map((c) => ({
        productId: c.product.id,
        quantity: c.quantity,
      }))
    );

    const order = await placeOrder({
      shippingAddress: currentAddress,
      paymentMethod,
      paymentDetails: {
        upiId: paymentMethod === 'UPI' ? upiId || paymentSettings.upiDetails.upiId : undefined,
        bankName:
          paymentMethod === 'NetBanking'
            ? selectedBank || paymentSettings.bankDetails.bankName
            : undefined,
        cardLast4: paymentMethod === 'Card' ? '8821' : undefined,
        transactionRef: transactionRef || (paymentMethod === 'UPI' && upiTransactionRef.trim() ? upiTransactionRef.trim() : undefined),
      },
    });

    setConfirmedOrder(order);
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      showToast('Your cart is empty', 'error');
      navigate('/products');
      return;
    }

    if (paymentMethod === 'COD' && codCaptcha !== generatedCaptcha) {
      showToast(`Please enter the correct verification code: ${generatedCaptcha}`, 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      if (paymentMethod !== 'COD') {
        const cfgRes = await fetch('/api/payments/config').then((r) => r.json()).catch(() => ({ razorpayEnabled: false }));
        if (cfgRes?.razorpayEnabled && cfgRes?.razorpayKeyId) {
          const loaded = await loadRazorpayScript();
          if (!loaded) {
            throw new Error('Could not load Razorpay Checkout SDK');
          }
          const orderRes = await fetch('/api/payments/razorpay/create-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amountInPaise: Math.round(totalAmount * 100) }),
          });
          const orderData = await orderRes.json();
          if (!orderRes.ok) {
            throw new Error(orderData?.error || 'Failed to initiate Razorpay payment');
          }

          await new Promise<void>((resolve, reject) => {
            const rzp = new (window as any).Razorpay({
              key: cfgRes.razorpayKeyId,
              amount: orderData.order.amount,
              currency: 'INR',
              name: 'SS ENTERPRISES',
              description: `Order Payment (${totalItems} items)`,
              order_id: orderData.order.id,
              prefill: {
                name: currentAddress.fullName,
                email: user?.email || '',
                contact: currentAddress.phone,
              },
              theme: { color: '#B85C38' },
              handler: async (response: any) => {
                try {
                  const verifyRes = await fetch('/api/payments/razorpay/verify', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(response),
                  });
                  const verifyData = await verifyRes.json();
                  if (!verifyRes.ok || !verifyData.verified) {
                    reject(new Error(verifyData?.error || 'Payment verification failed'));
                    return;
                  }
                  await finalizeOrder(verifyData.paymentId);
                  resolve();
                } catch (err) {
                  reject(err);
                }
              },
              modal: {
                ondismiss: () => reject(new Error('Payment cancelled')),
              },
            });
            rzp.open();
          });
          return;
        }
      }

      await finalizeOrder();
    } catch (err: any) {
      showToast(err?.message || 'Could not place order', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // If order was just placed, display Order Confirmation Screen
  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-champagne/50 p-8 sm:p-12 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto ring-8 ring-emerald-50">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Order Confirmed Successfully
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal mt-3 font-['Outfit',sans-serif]">
              Thank You for Your Order!
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-soft mt-1">
              Order ID: <strong className="font-mono text-charcoal">{confirmedOrder.orderNumber}</strong>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-ivory border border-champagne/50 text-left space-y-3 text-xs">
            <div className="flex justify-between pb-2 border-b border-champagne/50 font-semibold text-charcoal">
              <span>Estimated Delivery Date</span>
              <span className="text-gold-deep">{confirmedOrder.estimatedDelivery}</span>
            </div>
            <div>
              <p className="font-bold text-charcoal mb-1">Delivering To:</p>
              <p className="text-charcoal-soft">
                {confirmedOrder.shippingAddress.fullName} · {confirmedOrder.shippingAddress.phone}
              </p>
              <p className="text-charcoal-soft">{confirmedOrder.shippingAddress.streetAddress}</p>
              <p className="text-charcoal-soft">
                {confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.state} -{' '}
                {confirmedOrder.shippingAddress.pincode}
              </p>
            </div>
            <div className="pt-2 border-t border-champagne/50 flex justify-between font-bold text-charcoal">
              <span>Total Paid via {confirmedOrder.paymentMethod}</span>
              <span className="text-sm font-extrabold text-gold-deep tabular-nums">
                ₹{confirmedOrder.totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Demonstration Notice */}
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800 text-center">
            <strong>Demonstration Simulation:</strong> No real payment was charged. This simulated order is persisted to your local order book.
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              onClick={() => navigate('/orders')}
              className="px-6 py-3 bg-charcoal hover:bg-gold-deep text-white text-xs font-bold rounded-xl shadow-md transition-colors"
            >
              Track Order in "My Orders" →
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 border border-champagne/50 hover:bg-ivory text-charcoal text-xs font-semibold rounded-xl transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Navigation Breadcrumb & Back Button */}
      <div className="flex items-center gap-3 pb-3 border-b border-champagne/50 flex-wrap">
        <BackButton fallback="/cart" label="Back to Cart" />
        <Breadcrumbs
          items={[
            { label: 'Cart', path: '/cart' },
            { label: 'Express Checkout' },
          ]}
        />
      </div>

      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
          Express Checkout
        </h1>
        <p className="text-xs text-charcoal-soft mt-0.5">
          Step 2 of 2: Shipping address & Indian payment verification
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Address Selection & Payment (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* STEP 1: DELIVERY ADDRESS */}
          <div className="bg-white rounded-3xl border border-champagne/50 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-champagne/50">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-charcoal text-white flex items-center justify-center font-bold text-xs">
                  1
                </div>
                <h2 className="text-sm sm:text-base font-bold text-charcoal">
                  Select Delivery Address
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowNewAddressForm((v) => !v)}
                className="text-xs text-gold-deep hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showNewAddressForm ? 'Cancel' : 'Add New Address'}</span>
              </button>
            </div>

            {/* Delivery Service Region Notice */}
            <div className="p-3 bg-champagne-light border border-champagne/50 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold-deep shrink-0" />
                <span className="font-semibold text-charcoal">
                  Delivery is currently available exclusively in <strong className="text-gold-deep">Gurugram, Haryana</strong> (PIN 122001 - 122505).
                </span>
              </div>
              <span className="text-[11px] font-bold text-gold-deep bg-white px-2 py-0.5 rounded-lg border border-gold/30 hidden sm:inline-block">
                Express Same-Day & 24h
              </span>
            </div>

            {/* Saved Addresses Radio Cards */}
            {!showNewAddressForm ? (
              <div className="space-y-3">
                {user?.addresses && user.addresses.length > 0 ? (
                  user.addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`block p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        selectedAddressId === addr.id
                          ? 'border-gold bg-champagne-light/20 shadow-xs'
                          : 'border-champagne/50 hover:border-champagne bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="addressRadio"
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="mt-1 text-gold-deep focus:ring-gold"
                        />
                        <div className="flex-1 text-xs">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-charcoal">{addr.fullName}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-ivory-deep text-charcoal-soft">
                              {addr.type}
                            </span>
                            <span className="text-charcoal-soft font-medium">{addr.phone}</span>
                          </div>
                          <p className="text-charcoal-soft leading-relaxed">
                            {addr.streetAddress}
                            {addr.landmark ? `, ${addr.landmark}` : ''}
                          </p>
                          <p className="text-charcoal-soft">
                            {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                          </p>
                        </div>
                      </div>
                    </label>
                  ))
                ) : (
                  <div className="p-4 rounded-xl bg-ivory text-xs text-charcoal-soft">
                    No address saved. Please click "Add New Address" above.
                  </div>
                )}
              </div>
            ) : (
              /* Add New Address Form */
              <form onSubmit={handleAddNewAddress} className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={newAddr.fullName}
                      onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">10-Digit Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      value={newAddr.phone}
                      onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                      placeholder="e.g. 8285175906"
                      className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-charcoal mb-1">Flat / House No. / Street Address *</label>
                    <input
                      type="text"
                      required
                      value={newAddr.streetAddress}
                      onChange={(e) => setNewAddr({ ...newAddr, streetAddress: e.target.value })}
                      placeholder="e.g. Flat 402, DLF Phase 5, Golf Course Road"
                      className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Landmark (Optional)</label>
                    <input
                      type="text"
                      value={newAddr.landmark}
                      onChange={(e) => setNewAddr({ ...newAddr, landmark: e.target.value })}
                      placeholder="Near Cyber Hub / Sector Metro"
                      className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">6-Digit PIN Code (Gurugram) *</label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={newAddr.pincode}
                      onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                      placeholder="122002"
                      className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                      placeholder="Gurugram"
                      className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">State *</label>
                    <input
                      type="text"
                      required
                      value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                      placeholder="Haryana"
                      className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-charcoal text-white text-xs font-bold rounded-xl"
                  >
                    Save Address & Use
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewAddressForm(false)}
                    className="px-4 py-2 border border-champagne/50 text-charcoal text-xs font-semibold rounded-xl"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* STEP 2: PAYMENT METHOD (INDIAN MULTI-OPTION) */}
          <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-champagne/30">
              <div className="w-7 h-7 rounded-full bg-charcoal text-white flex items-center justify-center font-bold text-xs">
                2
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-charcoal">
                  Select Payment Option
                </h2>
                <p className="text-[11px] text-charcoal-soft">All Indian payment gateways simulated</p>
              </div>
            </div>

            {/* Payment Method Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: 'UPI', label: 'UPI & QR', icon: <QrCode className="w-4 h-4" />, enabled: paymentSettings.upiDetails.isEnabled },
                { id: 'Card', label: 'Cards (RuPay)', icon: <CreditCard className="w-4 h-4" />, enabled: true },
                { id: 'NetBanking', label: 'NetBanking & Transfer', icon: <Building className="w-4 h-4" />, enabled: paymentSettings.bankDetails.isEnabled },
                { id: 'COD', label: 'Cash on Delivery', icon: <Banknote className="w-4 h-4" />, enabled: paymentSettings.codSettings.isEnabled },
              ]
                .filter((m) => m.enabled !== false)
                .map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                    className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all ${
                      paymentMethod === m.id
                        ? 'border-gold bg-champagne-light/40 text-gold-deep font-bold shadow-xs'
                        : 'border-champagne/50 text-charcoal-soft hover:border-champagne'
                    }`}
                  >
                    {m.icon}
                    <span className="text-xs">{m.label}</span>
                  </button>
                ))}
            </div>

            {/* Payment Details Container */}
            <div className="p-4 sm:p-5 rounded-2xl bg-ivory border border-champagne/40">
              
              {/* UPI Option */}
              {paymentMethod === 'UPI' && (() => {
                const exactUpiUri = `upi://pay?pa=${encodeURIComponent(paymentSettings.upiDetails.upiId)}&pn=${encodeURIComponent(paymentSettings.upiDetails.displayName)}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent('SS Enterprises Order')}`;
                const dynamicQrUrl = paymentSettings.upiDetails.qrCodeUrl?.startsWith('data:')
                  ? paymentSettings.upiDetails.qrCodeUrl
                  : `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(exactUpiUri)}`;
                return (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    {/* Admin Configured Exact-Amount QR Code */}
                    <div className="w-36 h-36 bg-white p-2 rounded-2xl border border-champagne/50 shadow-sm flex flex-col items-center justify-center text-center shrink-0">
                      <img
                        src={dynamicQrUrl}
                        alt="SS ENTERPRISES Official QR"
                        className="w-28 h-28 object-contain rounded-lg"
                      />
                      <span className="text-[10px] font-bold text-gold-deep mt-1">
                        Scan &amp; Pay ₹{totalAmount.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="space-y-2.5 text-xs flex-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                            VERIFIED MERCHANT
                          </span>
                          <span className="font-bold text-charcoal">{paymentSettings.upiDetails.displayName}</span>
                        </div>
                        <a
                          href={exactUpiUri}
                          className="px-3 py-1.5 rounded-xl bg-charcoal hover:bg-gold-deep text-white text-[11px] font-bold transition-colors"
                        >
                          Pay ₹{totalAmount.toLocaleString('en-IN')} via UPI App &rarr;
                        </a>
                      </div>
                      
                      <div className="p-2.5 bg-white rounded-xl border border-champagne/50 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-charcoal-soft block font-semibold">STORE UPI ID</span>
                          <span className="font-mono font-bold text-charcoal text-xs sm:text-sm">
                            {paymentSettings.upiDetails.upiId}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(paymentSettings.upiDetails.upiId);
                            showToast('UPI ID copied to clipboard!', 'success');
                          }}
                          className="px-2.5 py-1 text-[11px] bg-champagne-light text-gold-deep font-bold rounded-lg hover:bg-charcoal hover:text-white transition-colors"
                        >
                          Copy
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-charcoal-soft mb-1">
                            Your UPI ID (Optional):
                          </label>
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="e.g. yourname@oksbi"
                            className="w-full px-3 py-2 bg-white border border-champagne/50 rounded-xl text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-charcoal-soft mb-1">
                            UPI UTR / Transaction Ref No.:
                          </label>
                          <input
                            type="text"
                            value={upiTransactionRef}
                            onChange={(e) => setUpiTransactionRef(e.target.value)}
                            placeholder="12-digit UTR after paying"
                            className="w-full px-3 py-2 bg-white border border-champagne/50 rounded-xl text-xs font-mono"
                          />
                        </div>
                      </div>

                      {paymentSettings.upiDetails.instructions && (
                        <p className="text-[11px] text-charcoal-soft bg-white/60 p-2 rounded-lg border border-champagne/30">
                          <strong>Note:</strong> {paymentSettings.upiDetails.instructions}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                );
              })()}

              {/* Cards Option */}
              {paymentMethod === 'Card' && (
                <div className="space-y-3 text-xs max-w-md">
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Card Number (RuPay, Visa, MC)</label>
                    <input
                      type="text"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-champagne/50 rounded-xl font-mono text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-charcoal mb-1">Valid Thru</label>
                      <input
                        type="text"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-champagne/50 rounded-xl font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-charcoal mb-1">CVV</label>
                      <input
                        type="password"
                        maxLength={3}
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-champagne/50 rounded-xl font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* NetBanking / Direct Bank Transfer Option */}
              {paymentMethod === 'NetBanking' && (
                <div className="space-y-4 text-xs">
                  {/* Admin Bank Account Details */}
                  {paymentSettings.bankDetails && paymentSettings.bankDetails.accountNumber && (
                    <div className="p-3.5 bg-white rounded-xl border border-champagne/50 space-y-2">
                      <div className="flex items-center justify-between pb-2 border-b border-champagne/30">
                        <span className="font-bold text-gold-deep flex items-center gap-1.5">
                          <Building className="w-3.5 h-3.5" />
                          SS ENTERPRISES Official Bank Account
                        </span>
                        <span className="text-[10px] text-charcoal-soft font-mono">NEFT / RTGS / IMPS</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                        <div>
                          <span className="text-charcoal-soft block">Bank Name</span>
                          <span className="font-semibold text-charcoal">{paymentSettings.bankDetails.bankName}</span>
                        </div>
                        <div>
                          <span className="text-charcoal-soft block">Account Holder</span>
                          <span className="font-semibold text-charcoal">{paymentSettings.bankDetails.accountHolder}</span>
                        </div>
                        <div>
                          <span className="text-charcoal-soft block">Account Number</span>
                          <span className="font-mono font-bold text-charcoal">{paymentSettings.bankDetails.accountNumber}</span>
                        </div>
                        <div>
                          <span className="text-charcoal-soft block">IFSC Code</span>
                          <span className="font-mono font-bold text-gold-deep">{paymentSettings.bankDetails.ifscCode}</span>
                        </div>
                        <div>
                          <span className="text-charcoal-soft block">Branch</span>
                          <span className="text-charcoal">{paymentSettings.bankDetails.branchName}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="font-bold text-charcoal mb-2">Or Choose Your Bank for Instant NetBanking:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra', 'Punjab National Bank'].map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setSelectedBank(b)}
                          className={`p-2.5 rounded-xl border text-xs font-semibold text-left transition-all ${
                            selectedBank === b
                              ? 'border-gold bg-white text-gold-deep shadow-xs'
                              : 'border-champagne/50 bg-white/70 text-charcoal'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* COD Option */}
              {paymentMethod === 'COD' && (
                <div className="space-y-3 text-xs">
                  <p className="font-bold text-charcoal">Cash on Delivery Verification</p>
                  <p className="text-charcoal-soft">
                    Pay securely in cash or via delivery agent UPI QR when your package arrives at your doorstep.
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <span className="px-3 py-1.5 bg-champagne/50 font-mono font-bold text-charcoal rounded-lg text-sm tracking-widest select-none">
                      {generatedCaptcha}
                    </span>
                    <input
                      type="text"
                      maxLength={4}
                      value={codCaptcha}
                      onChange={(e) => setCodCaptcha(e.target.value)}
                      placeholder="Enter 4 digits"
                      className="w-32 px-3 py-1.5 bg-white border border-champagne/50 rounded-xl font-mono text-xs"
                    />
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>

        {/* Right Column: Order Summary (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">
              Order Items ({totalItems})
            </h3>

            {/* Items summary */}
            <div className="divide-y divide-champagne/30 max-h-56 overflow-y-auto">
              {cart.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center gap-3 text-xs">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-10 h-10 object-cover rounded-lg bg-ivory-deep shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-charcoal truncate">{item.product.name}</p>
                    <p className="text-[11px] text-charcoal-soft">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold text-charcoal tabular-nums">
                    ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Price breakdown */}
            <div className="pt-3 border-t border-champagne/50 space-y-2 text-xs text-charcoal-soft">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-charcoal tabular-nums">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              {couponDiscountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Coupon Savings</span>
                  <span className="tabular-nums">- ₹{couponDiscountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Charge</span>
                {deliveryCharge === 0 ? (
                  <span className="font-bold text-emerald-600">FREE</span>
                ) : (
                  <span className="tabular-nums">₹{deliveryCharge}</span>
                )}
              </div>
              <div className="flex justify-between pt-2 border-t border-champagne/50 text-sm font-bold text-charcoal">
                <span>Total Amount</span>
                <span className="text-base text-gold-deep tabular-nums font-['Plus_Jakarta_Sans',sans-serif]">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-xl bg-charcoal hover:bg-gold-deep text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              {isSubmitting ? (
                <span>Generating Simulated Order...</span>
              ) : (
                <>
                  <span>Place Simulated Order (₹{totalAmount.toLocaleString('en-IN')})</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-charcoal-soft text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Simulated Sandbox Environment</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
