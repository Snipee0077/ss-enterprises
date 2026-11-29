import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product } from '../types';
import { useNotification } from './NotificationContext';

export interface Coupon {
  code: string;
  discountPercent: number;
  description: string;
}

const AVAILABLE_COUPONS: Coupon[] = [
  { code: 'WELCOME10', discountPercent: 10, description: '10% off on your first order' },
  { code: 'SSENTERPRISE20', discountPercent: 20, description: 'Special 20% festive discount' },
  { code: 'FREESHIP', discountPercent: 5, description: '5% bonus savings on cart' },
];

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedColor?: string, selectedSize?: string) => void;
  removeFromCart: (productId: string, selectedColor?: string, selectedSize?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedColor?: string, selectedSize?: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  totalOriginalPrice: number;
  totalDiscount: number;
  deliveryCharge: number;
  appliedCoupon: Coupon | null;
  couponDiscountAmount: number;
  totalAmount: number;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  availableCoupons: Coupon[];
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useNotification();
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('ss_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    try {
      const saved = localStorage.getItem('ss_coupon');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('ss_cart', JSON.stringify(cart));
    } catch {
      // LocalStorage quota or disabled
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem('ss_coupon', JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem('ss_coupon');
      }
    } catch {
      // ignore
    }
  }, [appliedCoupon]);

  const addToCart = (product: Product, quantity = 1, selectedColor?: string, selectedSize?: string) => {
    const color = selectedColor || (product.colors.length > 0 ? product.colors[0].name : undefined);
    const size = selectedSize || (product.sizes && product.sizes.length > 0 ? product.sizes[0] : undefined);

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedColor === color &&
          item.selectedSize === size
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prev, { product, quantity, selectedColor: color, selectedSize: size }];
      }
    });

    showToast(`Added "${product.name.slice(0, 30)}..." to Cart!`, 'success');
  };

  const removeFromCart = (productId: string, selectedColor?: string, selectedSize?: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.product.id === productId &&
            item.selectedColor === selectedColor &&
            item.selectedSize === selectedSize)
      )
    );
    showToast('Item removed from cart', 'info');
  };

  const updateQuantity = (productId: string, quantity: number, selectedColor?: string, selectedSize?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedColor, selectedSize);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (
          item.product.id === productId &&
          item.selectedColor === selectedColor &&
          item.selectedSize === selectedSize
        ) {
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalOriginalPrice = cart.reduce((sum, item) => sum + item.product.originalPrice * item.quantity, 0);
  const totalDiscount = totalOriginalPrice - subtotal;

  // Free delivery on orders ₹499 and above
  const deliveryCharge = subtotal > 499 || subtotal === 0 ? 0 : 49;

  const couponDiscountAmount = appliedCoupon ? Math.round((subtotal * appliedCoupon.discountPercent) / 100) : 0;
  const totalAmount = Math.max(0, subtotal - couponDiscountAmount + deliveryCharge);

  const applyCoupon = (code: string) => {
    const formattedCode = code.trim().toUpperCase();
    const matched = AVAILABLE_COUPONS.find((c) => c.code === formattedCode);
    if (matched) {
      setAppliedCoupon(matched);
      showToast(`Coupon "${matched.code}" applied! Saved ${matched.discountPercent}%`, 'success');
      return { success: true, message: `Coupon applied: ${matched.discountPercent}% off` };
    } else {
      showToast('Invalid coupon code. Try "WELCOME10" or "SSENTERPRISE20"', 'error');
      return { success: false, message: 'Invalid or expired promo code' };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed', 'info');
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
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
        availableCoupons: AVAILABLE_COUPONS,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
