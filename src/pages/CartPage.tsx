import React, { useState } from 'react';
import { useRouter } from '../router/RouterContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useNotification } from '../context/NotificationContext';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import {
  ShoppingBag,
  Trash2,
  Heart,
  ArrowRight,
  ShieldCheck,
  Tag,
  Truck,
  X,
} from 'lucide-react';

export const CartPage: React.FC = () => {
  const { navigate } = useRouter();
  const { showToast } = useNotification();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    totalItems,
    subtotal,
    totalOriginalPrice,
    totalDiscount,
    deliveryCharge,
    appliedCoupon,
    couponDiscountAmount,
    totalAmount,
    applyCoupon,
    removeCoupon,
    availableCoupons,
  } = useCart();
  const { addToWishlist } = useWishlist();

  const [couponInput, setCouponInput] = useState('');

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponInput.trim()) {
      applyCoupon(couponInput);
      setCouponInput('');
    }
  };

  const handleMoveToWishlist = (item: any) => {
    addToWishlist(item.product);
    removeFromCart(item.product.id, item.selectedColor, item.selectedSize);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-champagne-light text-gold-deep flex items-center justify-center mx-auto mb-4 border border-champagne/50">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-charcoal">
          Your Shopping Cart is Empty
        </h2>
        <p className="text-xs sm:text-sm text-charcoal-soft mt-2 max-w-sm mx-auto">
          Explore our handpicked collections of authentic Indian fashion, electronics, and home essentials.
        </p>
        <button
          onClick={() => navigate('/products')}
          className="mt-6 px-6 py-3 bg-charcoal hover:bg-gold-deep text-white text-xs font-bold rounded-xl shadow-md transition-colors cursor-pointer"
        >
          Explore Best Deals Now
        </button>
      </div>
    );
  }

  const amountNeededForFreeShip = Math.max(0, 499 - subtotal);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Navigation Breadcrumb & Back Button */}
      <div className="flex items-center gap-3 pb-3 border-b border-champagne/50 flex-wrap">
        <BackButton fallback="/products" label="Continue Shopping" />
        <Breadcrumbs items={[{ label: 'Shopping Cart' }]} />
      </div>

      {/* Page Title */}
      <div className="flex items-center justify-between pb-4 border-b border-champagne/50">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
            Shopping Cart ({totalItems} {totalItems === 1 ? 'Item' : 'Items'})
          </h1>
          <p className="text-xs text-charcoal-soft mt-0.5">
            Review your bag items before proceeding to secure simulated checkout
          </p>
        </div>
        <button
          onClick={() => navigate('/products')}
          className="text-xs font-semibold text-gold-deep hover:underline cursor-pointer hidden sm:block"
        >
          Continue Shopping →
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Cart Items List (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Free Shipping Progress Indicator */}
          <div className="p-3.5 rounded-2xl bg-white border border-champagne/50 shadow-xs flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gold/20 text-gold-deep flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div className="flex-1 text-xs">
              {amountNeededForFreeShip === 0 ? (
                <span className="font-bold text-gold-deep">
                  🎉 Congratulations! Your order qualifies for Free Express Delivery in Gurugram!
                </span>
              ) : (
                <span>
                  Add <strong className="font-bold text-gold-deep">₹{amountNeededForFreeShip}</strong> more for <strong>Free Express Delivery in Gurugram</strong>!
                </span>
              )}
            </div>
          </div>

          {/* Cart Items */}
          <div className="bg-white rounded-3xl border border-champagne/50 shadow-xs divide-y divide-champagne/50 overflow-hidden">
            {cart.map((item, index) => (
              <div key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}-${index}`} className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6">
                
                {/* Product Thumbnail */}
                <div
                  onClick={() => navigate('/product', { productId: item.product.id })}
                  className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl bg-ivory overflow-hidden shrink-0 cursor-pointer border border-champagne/50"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=150&q=80';
                    }}
                  />
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gold-deep">
                          {item.product.brand}
                        </span>
                        <h3
                          onClick={() => navigate('/product', { productId: item.product.id })}
                          className="text-sm sm:text-base font-bold text-charcoal hover:text-gold-deep transition-colors cursor-pointer line-clamp-2"
                        >
                          {item.product.name}
                        </h3>
                      </div>

                      {/* Item Total Price */}
                      <div className="text-right shrink-0">
                        <span className="text-base sm:text-lg font-bold text-charcoal tabular-nums">
                          ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                        <p className="text-[10px] text-charcoal-soft/70 line-through tabular-nums">
                          ₹{(item.product.originalPrice * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    {/* Selected Variations */}
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-charcoal-soft">
                      {item.selectedColor && (
                        <span className="bg-ivory px-2.5 py-0.5 rounded-md text-[11px] font-medium border border-champagne/50">
                          Color: {item.selectedColor}
                        </span>
                      )}
                      {item.selectedSize && (
                        <span className="bg-ivory px-2.5 py-0.5 rounded-md text-[11px] font-medium border border-champagne/50">
                          Size: {item.selectedSize}
                        </span>
                      )}
                      <span className="text-gold-deep text-[11px] font-medium">
                        {item.product.discountPercentage}% Off
                      </span>
                    </div>
                  </div>

                  {/* Quantity Stepper & Removal */}
                  <div className="mt-4 pt-3 border-t border-champagne/50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-champagne/50 rounded-xl bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedColor, item.selectedSize)}
                          className="px-2.5 py-1 text-charcoal hover:text-gold-deep font-bold text-xs cursor-pointer"
                        >
                          -
                        </button>
                        <span className="px-2.5 py-1 text-xs font-bold text-charcoal tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.quantity >= item.product.stockCount) {
                              showToast(`Only ${item.product.stockCount} units available in stock`, 'info');
                              return;
                            }
                            updateQuantity(item.product.id, item.quantity + 1, item.selectedColor, item.selectedSize);
                          }}
                          disabled={item.quantity >= item.product.stockCount}
                          className={`px-2.5 py-1 font-bold text-xs cursor-pointer ${
                            item.quantity >= item.product.stockCount
                              ? 'text-slate-300 cursor-not-allowed'
                              : 'text-charcoal hover:text-gold-deep'
                          }`}
                        >
                          +
                        </button>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[11px] text-charcoal-soft">
                          ₹{item.product.price.toLocaleString('en-IN')} each
                        </span>
                        {item.product.stockCount <= 5 && (
                          <span className="text-[10px] text-gold-deep font-bold">
                            Only {item.product.stockCount} left
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleMoveToWishlist(item)}
                        className="text-xs text-charcoal-soft hover:text-gold-deep flex items-center gap-1 font-medium transition-colors cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Save for Later</span>
                      </button>
                      <button
                        onClick={() => removeFromCart(item.product.id, item.selectedColor, item.selectedSize)}
                        className="text-xs text-rose-600 hover:text-rose-800 flex items-center gap-1 font-medium transition-colors cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Price Summary & Coupons (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Coupon Code Section */}
          <div className="bg-white rounded-3xl border border-champagne/50 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-charcoal">
              <Tag className="w-4 h-4 text-gold-deep" />
              <span>Apply Coupons & Promo Codes</span>
            </div>

            {appliedCoupon ? (
              <div className="p-3 rounded-xl bg-gold/15 border border-gold/30 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-gold-deep">
                    "{appliedCoupon.code}" Applied!
                  </p>
                  <p className="text-[11px] text-gold-deep/90 font-medium">
                    Saved ₹{couponDiscountAmount.toLocaleString('en-IN')} ({appliedCoupon.discountPercent}% off)
                  </p>
                </div>
                <button
                  onClick={removeCoupon}
                  className="p-1 text-gold-deep hover:text-rose-600 transition-colors cursor-pointer"
                  aria-label="Remove coupon"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter coupon code"
                  className="flex-1 px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs uppercase font-semibold text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/20"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-charcoal hover:bg-gold-deep text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </form>
            )}

            {/* Quick Available Coupon Chips */}
            <div className="space-y-1.5 pt-2 border-t border-champagne/50">
              <p className="text-[11px] font-semibold text-charcoal-soft">Available Coupons:</p>
              <div className="flex flex-col gap-1.5">
                {availableCoupons.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => applyCoupon(c.code)}
                    className="p-2 rounded-xl bg-ivory hover:bg-champagne-light border border-champagne/50 text-left transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <span className="font-mono font-bold text-xs text-gold-deep">{c.code}</span>
                      <p className="text-[10px] text-charcoal-soft">{c.description}</p>
                    </div>
                    <span className="text-[10px] font-bold text-gold-deep">Apply</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Price Summary Breakdown */}
          <div className="bg-white rounded-3xl border border-champagne/50 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">
              Order Price Details
            </h3>

            <div className="space-y-2.5 text-xs text-charcoal-soft divide-y divide-champagne/50">
              <div className="flex justify-between pt-1">
                <span>Total M.R.P. ({totalItems} items)</span>
                <span className="font-semibold text-charcoal tabular-nums">
                  ₹{totalOriginalPrice.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between pt-2">
                <span>Product Discount</span>
                <span className="font-semibold text-gold-deep tabular-nums">
                  - ₹{totalDiscount.toLocaleString('en-IN')}
                </span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between pt-2">
                  <span>Coupon Savings ({appliedCoupon.code})</span>
                  <span className="font-semibold text-gold-deep tabular-nums">
                    - ₹{couponDiscountAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              <div className="flex justify-between pt-2">
                <span>Delivery Charges</span>
                {deliveryCharge === 0 ? (
                  <span className="font-bold text-gold-deep">FREE</span>
                ) : (
                  <span className="font-semibold text-charcoal tabular-nums">₹{deliveryCharge}</span>
                )}
              </div>
              <p className="text-[11px] text-charcoal-soft bg-ivory px-2.5 py-1.5 rounded-lg border border-champagne/40">
                Delivery charges apply based on distance from our dispatch hub.
              </p>

              <div className="flex justify-between pt-3 text-sm font-bold text-charcoal border-t-2 border-champagne/50">
                <span>Total Payable Amount</span>
                <span className="text-base text-gold-deep tabular-nums">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-gold/15 text-[11px] text-gold-deep font-medium text-center">
              You will save ₹{(totalDiscount + couponDiscountAmount).toLocaleString('en-IN')} on this order!
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 px-6 rounded-xl bg-charcoal hover:bg-gold-deep text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 flex items-center justify-center gap-2 text-[10px] text-charcoal-soft">
              <ShieldCheck className="w-3.5 h-3.5 text-gold-deep" />
              <span>Safe & Secure Simulated Indian Checkout</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
