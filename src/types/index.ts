export type CategoryId =
  | 'electronics'
  | 'mens-fashion'
  | 'womens-fashion'
  | 'beauty-personal-care'
  | 'home-kitchen'
  | 'footwear'
  | 'watches-accessories'
  | 'grocery'
  | 'sports-fitness';

export interface Category {
  id: CategoryId;
  name: string;
  slug: string;
  itemCount: number;
  description: string;
  image: string;
  badge?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: CategoryId;
  price: number;
  originalPrice: number;
  discountPercentage: number;
  images: string[];
  rating: number;
  reviewCount: number;
  description: string;
  features: string[];
  colors: { name: string; hex: string }[];
  sizes?: string[];
  inStock: boolean;
  stockCount: number;
  sku?: string;
  status?: 'published' | 'draft';
  isTrending?: boolean;
  isBestDeal?: boolean;
  isFeatured?: boolean;
  deliveryDays: number;
  specifications: Record<string, string>;
  createdAt?: string;
}

export interface BankAccountDetails {
  accountHolder: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  branchName: string;
  isEnabled: boolean;
}

export interface UpiPaymentDetails {
  upiId: string;
  displayName: string;
  qrCodeUrl: string;
  instructions: string;
  isEnabled: boolean;
}

export interface PaymentSettings {
  bankDetails: BankAccountDetails;
  upiDetails: UpiPaymentDetails;
  codSettings: {
    isEnabled: boolean;
    maxAmount: number;
  };
  lastUpdated?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface WishlistItem {
  product: Product;
  addedAt: string;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  streetAddress: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  type: 'Home' | 'Work' | 'Other';
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  joinedDate: string;
  addresses: Address[];
  role?: 'customer' | 'admin';
}

export type PaymentMethod = 'UPI' | 'Card' | 'NetBanking' | 'COD';

export interface OrderItem {
  productId: string;
  productName: string;
  brand: string;
  price: number;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  items: OrderItem[];
  shippingAddress: Address;
  paymentMethod: PaymentMethod;
  paymentDetails?: {
    upiId?: string;
    bankName?: string;
    cardLast4?: string;
    transactionRef?: string;
  };
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  status: 'Confirmed' | 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered';
  estimatedDelivery: string;
  trackingHistory: {
    status: string;
    timestamp: string;
    location: string;
    completed: boolean;
  }[];
}

export type RoutePath =
  | '/'
  | '/products'
  | '/product'
  | '/category'
  | '/search'
  | '/cart'
  | '/checkout'
  | '/wishlist'
  | '/login'
  | '/signup'
  | '/account'
  | '/orders'
  | '/about'
  | '/contact'
  | '/faq'
  | '/privacy-policy'
  | '/terms-conditions'
  | '/admin'
  | '/admin/login';

