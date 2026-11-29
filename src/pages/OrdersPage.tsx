import React, { useState, useEffect } from 'react';
import { useRouter } from '../router/RouterContext';
import { useOrders } from '../context/OrderContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { PRODUCTS } from '../data/products';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { DeliveryMap } from '../components/common/DeliveryMap';
import {
  PackageCheck,
  Truck,
  CheckCircle2,
  Download,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  RefreshCw,
  MapPin,
} from 'lucide-react';

export const OrdersPage: React.FC = () => {
  const { navigate } = useRouter();
  const { orders, simulateNextMilestone } = useOrders();
  const { addToCart } = useCart();
  const { showToast } = useNotification();

  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(
    orders.length > 0 ? orders[0].id : null
  );

  const [selectedTrackingOrderId, setSelectedTrackingOrderId] = useState<string>(
    orders.length > 0 ? orders[0].id : ''
  );

  const [isAutoTracking, setIsAutoTracking] = useState<boolean>(false);

  // Auto-tracking timer simulation
  useEffect(() => {
    let timer: any;
    if (isAutoTracking && selectedTrackingOrderId) {
      const activeOrder = orders.find((o) => o.id === selectedTrackingOrderId);
      if (activeOrder && activeOrder.status !== 'Delivered') {
        timer = setInterval(() => {
          simulateNextMilestone(selectedTrackingOrderId);
        }, 3500);
      } else if (activeOrder && activeOrder.status === 'Delivered') {
        setIsAutoTracking(false);
      }
    }
    return () => clearInterval(timer);
  }, [isAutoTracking, selectedTrackingOrderId, orders, simulateNextMilestone]);

  const toggleExpand = (id: string) => {
    setExpandedOrderId((prev) => (prev === id ? null : id));
  };

  const handleDownloadInvoice = (orderNumber: string) => {
    showToast(`Invoice for ${orderNumber} generated & downloaded (Demo PDF)`, 'info');
  };

  const handleBuyAgain = (productId: string) => {
    const matched = PRODUCTS.find((p) => p.id === productId);
    if (matched) {
      addToCart(matched, 1);
      navigate('/cart');
    }
  };

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-champagne-light text-gold-deep flex items-center justify-center mx-auto mb-4 border border-champagne/50">
          <PackageCheck className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-charcoal">
          No Orders Placed Yet
        </h2>
        <p className="text-xs sm:text-sm text-charcoal-soft mt-2 max-w-sm mx-auto">
          You haven't placed any orders yet. Explore our best deals and test the simulated checkout!
        </p>
        <button
          onClick={() => navigate('/products')}
          className="mt-6 px-6 py-3 bg-charcoal hover:bg-gold-deep text-white text-xs font-bold rounded-xl shadow-md transition-colors cursor-pointer"
        >
          Explore Catalog Now
        </button>
      </div>
    );
  }

  const activeTrackingOrder =
    orders.find((o) => o.id === selectedTrackingOrderId) || orders[0];

  const getStatusProgress = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 20;
      case 'Processing':
        return 45;
      case 'Shipped':
        return 70;
      case 'Out for Delivery':
        return 90;
      case 'Delivered':
        return 100;
      default:
        return 20;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Navigation Breadcrumb & Back Button */}
      <div className="flex items-center gap-3 pb-3 border-b border-champagne/50 flex-wrap">
        <BackButton fallback="/account" label="Back to Account" />
        <Breadcrumbs
          items={[
            { label: 'My Account', path: '/account' },
            { label: 'Orders & Real-Time Tracking' },
          ]}
        />
      </div>

      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-champagne/50">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
            My Orders & Real-Time Tracking
          </h1>
          <p className="text-xs text-charcoal-soft mt-0.5">
            Simulate live delivery milestones and courier status updates in real-time
          </p>
        </div>
        <button
          onClick={() => navigate('/products')}
          className="text-xs font-semibold text-gold-deep hover:underline cursor-pointer hidden sm:block"
        >
          Browse More Items →
        </button>
      </div>

      {/* ================= REAL-TIME SHIPPING TRACKER FEATURE ================= */}
      {activeTrackingOrder && (
        <div className="bg-charcoal text-white rounded-3xl p-6 sm:p-8 shadow-md border border-pure-white/10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-pure-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gold text-charcoal flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5 text-ivory" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-champagne-light">
                    Live Shipping Status Simulator
                  </span>
                  <span className="flex items-center gap-1 bg-gold/30 text-champagne text-[10px] font-semibold px-2 py-0.5 rounded-full border border-gold/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold animate-ping" />
                    LIVE
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold mt-0.5 text-white">
                  Order #{activeTrackingOrder.orderNumber}
                </h3>
              </div>
            </div>

            {/* Tracker Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Order selector if multiple */}
              {orders.length > 1 && (
                <select
                  value={selectedTrackingOrderId}
                  onChange={(e) => setSelectedTrackingOrderId(e.target.value)}
                  className="bg-pure-white/5 border border-pure-white/15 text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold cursor-pointer"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.id} className="bg-charcoal text-white">
                      #{o.orderNumber} ({o.status})
                    </option>
                  ))}
                </select>
              )}

              {/* Advance Milestone Button */}
              {activeTrackingOrder.status !== 'Delivered' ? (
                <button
                  type="button"
                  onClick={() => simulateNextMilestone(activeTrackingOrder.id)}
                  className="px-4 py-2 bg-gold hover:bg-champagne text-charcoal text-xs font-bold rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Simulate Next Courier Scan</span>
                </button>
              ) : (
                <span className="px-3.5 py-1.5 bg-gold/30 text-champagne text-xs font-bold rounded-xl border border-gold/40 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-champagne" />
                  Package Delivered
                </span>
              )}

              {/* Auto-Track Toggle */}
              {activeTrackingOrder.status !== 'Delivered' && (
                <button
                  type="button"
                  onClick={() => setIsAutoTracking((v) => !v)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border cursor-pointer ${
                    isAutoTracking
                      ? 'bg-gold text-charcoal border-gold font-bold'
                      : 'bg-white/10 hover:bg-white/15 text-white border-white/20'
                  }`}
                >
                  {isAutoTracking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isAutoTracking ? 'Pause Auto-Advance' : 'Auto-Advance Live'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-ivory/80 font-medium">
              <span>Status: <strong className="text-white font-bold">{activeTrackingOrder.status}</strong></span>
              <span>Estimated Arrival: <strong className="text-white font-bold">{activeTrackingOrder.estimatedDelivery}</strong></span>
            </div>

            <div className="w-full h-2.5 bg-black/30 rounded-full overflow-hidden p-0.5 border border-pure-white/15">
              <div
                className="h-full bg-gradient-to-r from-gold via-amber-400 to-gold rounded-full transition-all duration-700 ease-out"
                style={{ width: `${getStatusProgress(activeTrackingOrder.status)}%` }}
              />
            </div>
          </div>

          {/* 5 Real-Time Tracking Checkpoints */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
            {activeTrackingOrder.trackingHistory.map((step, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl border transition-all ${
                  step.completed
                    ? 'bg-pure-white/5 border-gold/50 text-white'
                    : 'bg-charcoal/60 border-pure-white/15 text-ivory/50'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      step.completed ? 'bg-gold text-charcoal' : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {step.completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                  </span>
                  <span className={`text-xs font-bold truncate ${step.completed ? 'text-white' : 'text-slate-400'}`}>
                    {step.status.split(' ')[0]} {step.status.split(' ')[1] || ''}
                  </span>
                </div>
                <p className="text-[11px] leading-tight text-ivory/80 line-clamp-2">
                  {step.status}
                </p>
                <p className="text-[10px] text-ivory/50 mt-1 font-mono">{step.timestamp}</p>
                <p className="text-[9px] text-champagne-light/70 truncate mt-0.5">{step.location}</p>
              </div>
            ))}
          </div>

          {/* Current Live Status Banner */}
          <div className="p-4 rounded-2xl bg-pure-white/5 border border-pure-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-champagne shrink-0" />
              <div>
                <span className="text-[11px] text-ivory/60">Current Courier Checkpoint:</span>
                <p className="font-semibold text-white">
                  {activeTrackingOrder.trackingHistory.filter((s) => s.completed).slice(-1)[0]?.location || 'In Dispatch'} · Destination: {activeTrackingOrder.shippingAddress.city} ({activeTrackingOrder.shippingAddress.pincode})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-ivory/80">
              <span className="font-mono text-[11px] bg-black/30 border border-pure-white/15 px-2.5 py-1 rounded-lg">
                Logistics Partner: BlueDart Air Express
              </span>
            </div>
          </div>

          {/* Interactive Delivery Route Map */}
          <DeliveryMap order={activeTrackingOrder} />
        </div>
      )}

      {/* Orders List */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-charcoal">
          All Placed Orders ({orders.length})
        </h3>

        {orders.map((order) => {
          const isExpanded = expandedOrderId === order.id;

          return (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-champagne/50 shadow-xs overflow-hidden transition-all"
            >
              {/* Order Header Ribbon */}
              <div
                onClick={() => toggleExpand(order.id)}
                className="p-5 sm:p-6 bg-ivory hover:bg-champagne-light border-b border-champagne/50 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer transition-colors"
              >
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-soft">
                      Order ID
                    </span>
                    <p className="font-mono font-bold text-charcoal text-sm">{order.orderNumber}</p>
                  </div>
                  <div className="h-6 w-px bg-champagne/50 hidden sm:block" />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-soft">
                      Date Placed
                    </span>
                    <p className="font-semibold text-charcoal">{order.date}</p>
                  </div>
                  <div className="h-6 w-px bg-champagne/50 hidden sm:block" />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-soft">
                      Total Paid
                    </span>
                    <p className="font-bold text-gold-deep tabular-nums">
                      ₹{order.totalAmount.toLocaleString('en-IN')} via {order.paymentMethod}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      order.status === 'Delivered'
                        ? 'bg-gold/15 text-gold-deep border-gold/30'
                        : order.status === 'Shipped' || order.status === 'Out for Delivery'
                        ? 'bg-blue-50 text-blue-800 border-blue-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    ● {order.status}
                  </span>

                  <button
                    type="button"
                    className="p-1 text-charcoal-soft hover:text-charcoal cursor-pointer"
                    aria-label="Toggle details"
                  >
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Order Body Details */}
              {isExpanded && (
                <div className="p-5 sm:p-6 space-y-6 animate-in fade-in-50">
                  
                  {/* Tracking Stepper & Live Milestone Button */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-ivory border border-champagne/50 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-gold-deep" />
                        <span>Delivery Milestone Stepper</span>
                      </h4>

                      {order.status !== 'Delivered' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            simulateNextMilestone(order.id);
                          }}
                          className="px-3 py-1.5 bg-charcoal hover:bg-gold-deep text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Simulate Next Step</span>
                        </button>
                      )}
                    </div>

                    <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-champagne/50">
                      {order.trackingHistory.map((step, idx) => (
                        <div key={idx} className="relative">
                          <span
                            className={`absolute -left-6 top-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                              step.completed
                                ? 'bg-gold-deep border-gold text-white'
                                : 'bg-white border-champagne/50'
                            }`}
                          >
                            {step.completed && <CheckCircle2 className="w-3 h-3" />}
                          </span>
                          <div className="text-xs">
                            <p className={`font-bold ${step.completed ? 'text-charcoal' : 'text-charcoal-soft'}`}>
                              {step.status}
                            </p>
                            <p className="text-[11px] text-charcoal-soft">
                              {step.timestamp} · {step.location}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Items in this Order */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal">
                      Order Items ({order.items.length})
                    </h4>

                    <div className="divide-y divide-champagne/50 border border-champagne/50 rounded-2xl overflow-hidden bg-white">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.productName}
                              className="w-14 h-14 object-cover rounded-xl bg-ivory shrink-0 border border-champagne/50"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=150&q=80';
                              }}
                            />
                            <div>
                              <span className="text-[10px] font-bold uppercase text-gold-deep">
                                {item.brand}
                              </span>
                              <h5 className="text-xs sm:text-sm font-semibold text-charcoal line-clamp-1">
                                {item.productName}
                              </h5>
                              <div className="flex items-center gap-2 text-[11px] text-charcoal-soft mt-0.5">
                                {item.selectedColor && <span>Color: {item.selectedColor}</span>}
                                {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                                <span>Qty: {item.quantity}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-4">
                            <span className="text-sm font-bold text-charcoal tabular-nums">
                              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                            </span>
                            <button
                              onClick={() => handleBuyAgain(item.productId)}
                              className="px-3 py-1.5 bg-champagne-light hover:bg-charcoal text-gold-deep hover:text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer border border-gold/20"
                            >
                              Buy Again
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Delivery Address & Actions */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-champagne/50 text-xs">
                    <div>
                      <p className="font-bold text-charcoal">Delivery Address:</p>
                      <p className="text-charcoal-soft">
                        {order.shippingAddress.fullName} · {order.shippingAddress.streetAddress},{' '}
                        {order.shippingAddress.city} - {order.shippingAddress.pincode}
                      </p>
                    </div>

                    <div className="flex gap-2 self-end sm:self-auto">
                      <button
                        onClick={() => handleDownloadInvoice(order.orderNumber)}
                        className="px-3.5 py-2 border border-champagne/50 hover:bg-champagne-light text-charcoal rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-charcoal-soft" />
                        <span>Download Invoice</span>
                      </button>
                    </div>
                  </div>

                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
