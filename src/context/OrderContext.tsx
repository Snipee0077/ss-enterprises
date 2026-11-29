import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Address, Order, OrderItem, PaymentMethod } from '../types';
import { useNotification } from './NotificationContext';
import { useCart } from './CartContext';
import { useAuth } from './AuthContext';
import { useAdminAuth } from './AdminAuthContext';
import { apiFetch, getAdminToken, getUserToken } from '../lib/api';

interface PlaceOrderParams {
  shippingAddress: Address;
  paymentMethod: PaymentMethod;
  paymentDetails?: {
    upiId?: string;
    bankName?: string;
    cardLast4?: string;
    transactionRef?: string;
  };
}

interface OrderContextType {
  orders: Order[];
  placeOrder: (params: PlaceOrderParams) => Promise<Order>;
  getOrderById: (id: string) => Order | undefined;
  lastPlacedOrder: Order | null;
  clearLastPlacedOrder: () => void;
  updateOrderStatus: (orderId: string, newStatus: Order['status']) => Promise<void>;
  simulateNextMilestone: (orderId: string) => Promise<void>;
  pendingOrdersCount: number;
  totalRevenue: number;
  averageOrderValue: number;
  dailyActiveOrdersCount: number;
  todayOrdersCount: number;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useNotification();
  const { cart, subtotal, couponDiscountAmount, deliveryCharge, totalAmount, clearCart } = useCart();
  const { isLoggedIn } = useAuth();
  const { isAdminAuthenticated } = useAdminAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const useAdmin = isAdminAuthenticated && Boolean(getAdminToken());
    if (!useAdmin && !getUserToken()) {
      setOrders([]);
      return;
    }
    apiFetch<{ orders: Order[] }>('/api/orders', { useAdminToken: useAdmin })
      .then((res) => setOrders(res.orders || []))
      .catch(() => {
        // ignore
      });
  }, [isLoggedIn, isAdminAuthenticated]);

  const placeOrder = async ({ shippingAddress, paymentMethod, paymentDetails }: PlaceOrderParams): Promise<Order> => {
    const orderItems: OrderItem[] = cart.map((c) => ({
      productId: c.product.id,
      productName: c.product.name,
      brand: c.product.brand,
      price: c.product.price,
      quantity: c.quantity,
      selectedColor: c.selectedColor,
      selectedSize: c.selectedSize,
      image: c.product.images[0],
    }));

    const res = await apiFetch<{ order: Order }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        items: orderItems,
        shippingAddress,
        paymentMethod,
        paymentDetails,
        subtotal,
        discountAmount: couponDiscountAmount,
        deliveryCharge,
        totalAmount,
      }),
    });

    setOrders((prev) => [res.order, ...prev]);
    setLastPlacedOrder(res.order);
    clearCart();
    showToast(`Order #${res.order.orderNumber} placed successfully!`, 'success');
    return res.order;
  };

  const getOrderById = (id: string) => orders.find((o) => o.id === id);

  const clearLastPlacedOrder = () => setLastPlacedOrder(null);

  const updateOrderStatus = async (orderId: string, newStatus: Order['status']): Promise<void> => {
    const res = await apiFetch<{ order: Order }>(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      useAdminToken: true,
      body: JSON.stringify({ status: newStatus }),
    });
    setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
    showToast(`Order status updated to "${newStatus}"`, 'success');
  };

  const simulateNextMilestone = async (orderId: string): Promise<void> => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    const sequence: Order['status'][] = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
    const currentIdx = sequence.indexOf(target.status);
    if (currentIdx === -1 || currentIdx >= sequence.length - 1) return;
    await updateOrderStatus(orderId, sequence[currentIdx + 1]);
  };

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status !== 'Delivered').length,
    [orders]
  );

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.totalAmount, 0),
    [orders]
  );

  const averageOrderValue = useMemo(
    () => (orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0),
    [orders.length, totalRevenue]
  );

  const dailyActiveOrdersCount = useMemo(
    () => orders.filter((o) => o.status !== 'Delivered').length,
    [orders]
  );

  const todayOrdersCount = useMemo(() => orders.length, [orders]);

  return (
    <OrderContext.Provider
      value={{
        orders,
        placeOrder,
        getOrderById,
        lastPlacedOrder,
        clearLastPlacedOrder,
        updateOrderStatus,
        simulateNextMilestone,
        pendingOrdersCount,
        totalRevenue,
        averageOrderValue,
        dailyActiveOrdersCount,
        todayOrdersCount,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
