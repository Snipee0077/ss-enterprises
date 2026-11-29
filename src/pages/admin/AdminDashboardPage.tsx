import React, { useState, useMemo, useRef } from 'react';
import { useRouter } from '../../router/RouterContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useProducts } from '../../context/ProductContext';
import { usePaymentSettings } from '../../context/PaymentSettingsContext';
import { useOrders } from '../../context/OrderContext';
import { useNotification } from '../../context/NotificationContext';
import { CATEGORIES } from '../../data/categories';
import { CategoryId, Product, Order } from '../../types';
import { BackButton } from '../../components/common/BackButton';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Boxes,
  IndianRupee,
  CreditCard,
  ShoppingBag,
  LogOut,
  ExternalLink,
  Shield,
  Search,
  SlidersHorizontal,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  QrCode,
  Upload,
  Save,
  RotateCcw,
  Truck,
  Check,
  X,
  Plus,
  Activity,
  ArrowUpRight,
  BarChart3,
  PieChart,
  Calendar,
  Sparkles,
  Clock,
  Layers,
  Menu,
} from 'lucide-react';

type AdminTab =
  | 'dashboard'
  | 'products'
  | 'add-product'
  | 'inventory'
  | 'pricing'
  | 'payments'
  | 'orders';

export const AdminDashboardPage: React.FC = () => {
  const { navigate } = useRouter();
  const { adminUser, isAdminAuthenticated, adminLogout } = useAdminAuth();
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    togglePublishProduct,
    updateStock,
    updatePrice,
    resetToDefaultCatalog,
    totalProductsCount,
    publishedCount,
    totalStockUnits,
    outOfStockCount,
    lowStockCount,
  } = useProducts();
  const {
    settings: paymentSettings,
    updateBankDetails,
    updateUpiDetails,
    updateCodSettings,
    uploadQrCodeImage,
    removeQrCodeImage,
  } = usePaymentSettings();
  const {
    orders,
    updateOrderStatus,
    simulateNextMilestone,
    pendingOrdersCount,
    totalRevenue,
    averageOrderValue,
    dailyActiveOrdersCount,
    todayOrdersCount,
  } = useOrders();
  const { showToast } = useNotification();

  // Active view tab
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Interactive Analytics Card States
  const [revenueTimeframe, setRevenueTimeframe] = useState<'all' | 'today' | '7d' | '30d'>('all');
  const [activeOrderCategory, setActiveOrderCategory] = useState<'all-active' | 'processing' | 'shipped' | 'out'>('all-active');
  const [analyticsDetailModal, setAnalyticsDetailModal] = useState<'revenue' | 'active-orders' | 'aov' | null>(null);

  // Real-Time Calculated Revenue Analytics
  const revenueAnalytics = useMemo(() => {
    let filtered = [...orders];
    const todayStr = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    if (revenueTimeframe === 'today') {
      filtered = orders.filter((o) => o.date.includes(todayStr) || o.status !== 'Delivered');
    } else if (revenueTimeframe === '7d') {
      // Last 7 days simulation (sample latest orders)
      filtered = orders.slice(0, Math.max(1, Math.ceil(orders.length * 0.8)));
    } else if (revenueTimeframe === '30d') {
      filtered = orders;
    }

    const calculatedRevenue = filtered.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const calculatedAov = filtered.length > 0 ? Math.round(calculatedRevenue / filtered.length) : 0;

    // Payment Methods Breakdown
    const upiTotal = orders
      .filter((o) => o.paymentMethod === 'UPI')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const cardTotal = orders
      .filter((o) => o.paymentMethod === 'Card')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const netBankTotal = orders
      .filter((o) => o.paymentMethod === 'NetBanking')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const codTotal = orders
      .filter((o) => o.paymentMethod === 'COD')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    // Realized vs Pending Breakdown
    const deliveredRevenue = orders
      .filter((o) => o.status === 'Delivered')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const inTransitRevenue = orders
      .filter((o) => o.status !== 'Delivered')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    return {
      displayedRevenue: calculatedRevenue,
      displayedOrdersCount: filtered.length,
      displayedAov: calculatedAov,
      upiTotal,
      cardTotal,
      netBankTotal,
      codTotal,
      deliveredRevenue,
      inTransitRevenue,
    };
  }, [orders, revenueTimeframe]);

  // Real-Time Calculated AOV & Basket Metrics
  const aovAnalytics = useMemo(() => {
    if (orders.length === 0) {
      return {
        maxTicket: 0,
        minTicket: 0,
        totalItemsSold: 0,
        avgItemsPerCart: '0.0',
        totalCustomerSavings: 0,
      };
    }
    const orderAmounts = orders.map((o) => o.totalAmount);
    const maxTicket = Math.max(...orderAmounts);
    const minTicket = Math.min(...orderAmounts);
    const totalItemsSold = orders.reduce(
      (acc, o) => acc + o.items.reduce((iAcc, it) => iAcc + it.quantity, 0),
      0
    );
    const avgItemsPerCart = (totalItemsSold / orders.length).toFixed(1);
    const totalCustomerSavings = orders.reduce((acc, o) => acc + (o.discountAmount || 0), 0);

    return {
      maxTicket,
      minTicket,
      totalItemsSold,
      avgItemsPerCart,
      totalCustomerSavings,
    };
  }, [orders]);

  // Real-Time Active Orders List & Breakdown
  const activeOrdersBreakdown = useMemo(() => {
    const confirmedCount = orders.filter((o) => o.status === 'Confirmed').length;
    const processingCount = orders.filter((o) => o.status === 'Processing').length;
    const shippedCount = orders.filter((o) => o.status === 'Shipped').length;
    const outForDeliveryCount = orders.filter((o) => o.status === 'Out for Delivery').length;
    const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;

    const filteredActiveList = orders.filter((o) => {
      if (activeOrderCategory === 'processing') return o.status === 'Processing' || o.status === 'Confirmed';
      if (activeOrderCategory === 'shipped') return o.status === 'Shipped';
      if (activeOrderCategory === 'out') return o.status === 'Out for Delivery';
      return o.status !== 'Delivered';
    });

    return {
      confirmedCount,
      processingCount,
      shippedCount,
      outForDeliveryCount,
      deliveredCount,
      filteredActiveList,
    };
  }, [orders, activeOrderCategory]);

  // Search & Filters in Products / Inventory / Pricing
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [filterStockStatus, setFilterStockStatus] = useState<'all' | 'low' | 'out'>('all');

  // Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Delete Confirmation Modal State
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  // Add Product Form State
  const [newProd, setNewProd] = useState({
    name: '',
    brand: '',
    category: 'electronics' as CategoryId,
    price: 999,
    originalPrice: 1999,
    sku: '',
    stockCount: 20,
    status: 'published' as 'published' | 'draft',
    description: '',
    image1: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    image2: '',
    deliveryDays: 3,
    sizes: 'S, M, L, XL',
    colors: 'Royal Violet, Obsidian Black',
    specMaterial: 'Premium Certified Materials',
    specWarranty: '1 Year Brand Warranty',
    specOrigin: 'India',
  });

  // Payment Settings Local Form State
  const [bankForm, setBankForm] = useState(paymentSettings.bankDetails);
  const [upiForm, setUpiForm] = useState(paymentSettings.upiDetails);
  const [codForm, setCodForm] = useState(paymentSettings.codSettings);
  const qrFileInputRef = useRef<HTMLInputElement>(null);

  // Price Management Inline Inputs
  const [priceEdits, setPriceEdits] = useState<Record<string, { price: number; originalPrice: number }>>({});

  // Protect Admin route: If not authenticated, redirect to /admin/login
  React.useEffect(() => {
    if (!isAdminAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAdminAuthenticated, navigate]);

  if (!isAdminAuthenticated || !adminUser) {
    return null;
  }

  // Filtered products list for table views
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (p.sku && p.sku.toLowerCase().includes(q));
        if (!matches) return false;
      }
      if (filterCategory !== 'all' && p.category !== filterCategory) {
        return false;
      }
      if (filterStatus !== 'all' && p.status !== filterStatus) {
        return false;
      }
      if (filterStockStatus === 'low' && (p.stockCount > 10 || p.stockCount === 0)) {
        return false;
      }
      if (filterStockStatus === 'out' && p.stockCount > 0) {
        return false;
      }
      return true;
    });
  }, [products, searchQuery, filterCategory, filterStatus, filterStockStatus]);

  // Handle Add Product Submit
  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.name || !newProd.brand || !newProd.price) {
      showToast('Please fill all required product fields', 'error');
      return;
    }

    const images = [newProd.image1.trim()];
    if (newProd.image2.trim()) images.push(newProd.image2.trim());

    const sizes = newProd.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const colors = newProd.colors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .map((name) => ({ name, hex: '#5936C9' }));

    const created = addProduct({
      name: newProd.name.trim(),
      brand: newProd.brand.trim(),
      category: newProd.category,
      price: Number(newProd.price),
      originalPrice: Number(newProd.originalPrice),
      discountPercentage: 0,
      images,
      rating: 4.8,
      reviewCount: 1,
      description: newProd.description || 'Verified authentic product from SS ENTERPRISES.',
      features: [
        '100% Genuine Certified Quality',
        'Direct Sourced with Warranty',
        'Doorstep Express Delivery eligible',
      ],
      colors: colors.length > 0 ? colors : [{ name: 'Standard', hex: '#5936C9' }],
      sizes: sizes.length > 0 ? sizes : undefined,
      inStock: Number(newProd.stockCount) > 0,
      stockCount: Number(newProd.stockCount),
      sku: newProd.sku.trim() || undefined,
      status: newProd.status,
      deliveryDays: Number(newProd.deliveryDays),
      specifications: {
        Material: newProd.specMaterial,
        Warranty: newProd.specWarranty,
        'Country of Origin': newProd.specOrigin,
      },
    });

    setActiveTab('products');
  };

  // Handle Edit Product Submit
  const handleEditProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    updateProduct(editingProduct.id, {
      name: editingProduct.name,
      brand: editingProduct.brand,
      category: editingProduct.category,
      price: Number(editingProduct.price),
      originalPrice: Number(editingProduct.originalPrice),
      stockCount: Number(editingProduct.stockCount),
      status: editingProduct.status,
      description: editingProduct.description,
      sku: editingProduct.sku,
    });

    setEditingProduct(null);
  };

  // Handle QR Code file upload
  const handleQrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          uploadQrCodeImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Save Payment Settings
  const handleSavePaymentSettings = () => {
    updateBankDetails(bankForm);
    updateUpiDetails(upiForm);
    updateCodSettings(codForm);
    showToast('All payment receiving details saved successfully', 'success');
  };

  // Handle Inline Price Update
  const handleInlinePriceSave = (productId: string) => {
    const edit = priceEdits[productId];
    if (edit) {
      updatePrice(productId, edit.price, edit.originalPrice);
      setPriceEdits((prev) => {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      });
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col lg:flex-row text-charcoal">
      
      {/* ================= MATERIAL DESIGN 3: DESKTOP SIDEBAR ================= */}
      <aside className="hidden lg:flex w-64 bg-white text-charcoal flex-col justify-between shrink-0 border-r border-champagne/50 shadow-xs">
        <div>
          {/* Brand & Badge */}
          <div className="p-6 border-b border-champagne/50">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl font-black text-charcoal">
                SS ENTERPRISES
              </span>
              <span className="w-2 h-2 rounded-full bg-gold" />
            </div>
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold text-gold-deep bg-gold/15 px-2.5 py-1 rounded-full border border-gold/30 w-fit">
              <Shield className="w-3 h-3 text-gold-deep" />
              <span>Owner Admin Console</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full px-4 py-3 rounded-2xl flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-champagne-light text-gold-deep font-bold shadow-xs'
                  : 'text-charcoal-soft hover:text-charcoal hover:bg-ivory'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-gold-deep" />
              <span>Dashboard Overview</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full px-4 py-3 rounded-2xl flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-champagne-light text-gold-deep font-bold shadow-xs'
                  : 'text-charcoal-soft hover:text-charcoal hover:bg-ivory'
              }`}
            >
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4" />
                <span>All Products</span>
              </div>
              <span className="text-[10px] font-mono bg-ivory border border-champagne/50 px-2 py-0.5 rounded-full text-charcoal">
                {totalProductsCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('add-product')}
              className={`w-full px-4 py-3 rounded-2xl flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === 'add-product'
                  ? 'bg-champagne-light text-gold-deep font-bold shadow-xs'
                  : 'text-charcoal-soft hover:text-charcoal hover:bg-ivory'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add New Product</span>
            </button>

            <button
              onClick={() => setActiveTab('inventory')}
              className={`w-full px-4 py-3 rounded-2xl flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'inventory'
                  ? 'bg-champagne-light text-gold-deep font-bold shadow-xs'
                  : 'text-charcoal-soft hover:text-charcoal hover:bg-ivory'
              }`}
            >
              <div className="flex items-center gap-3">
                <Boxes className="w-4 h-4" />
                <span>Inventory Control</span>
              </div>
              {lowStockCount > 0 && (
                <span className="text-[10px] font-bold bg-gold/15 text-gold-deep px-2 py-0.5 rounded-full border border-gold/30">
                  {lowStockCount} Low
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('pricing')}
              className={`w-full px-4 py-3 rounded-2xl flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === 'pricing'
                  ? 'bg-champagne-light text-gold-deep font-bold shadow-xs'
                  : 'text-charcoal-soft hover:text-charcoal hover:bg-ivory'
              }`}
            >
              <IndianRupee className="w-4 h-4" />
              <span>Price Management</span>
            </button>

            <button
              onClick={() => setActiveTab('payments')}
              className={`w-full px-4 py-3 rounded-2xl flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === 'payments'
                  ? 'bg-champagne-light text-gold-deep font-bold shadow-xs'
                  : 'text-charcoal-soft hover:text-charcoal hover:bg-ivory'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Payment Settings</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full px-4 py-3 rounded-2xl flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-champagne-light text-gold-deep font-bold shadow-xs'
                  : 'text-charcoal-soft hover:text-charcoal hover:bg-ivory'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4" />
                <span>Orders & Fulfillment</span>
              </div>
              {pendingOrdersCount > 0 && (
                <span className="text-[10px] font-bold bg-charcoal text-white px-2 py-0.5 rounded-full">
                  {pendingOrdersCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-champagne/50 space-y-2 text-xs">
          <button
            onClick={() => navigate('/')}
            className="w-full py-2.5 px-3 rounded-xl bg-ivory hover:bg-champagne-light text-charcoal hover:text-gold-deep flex items-center justify-center gap-2 transition-colors font-semibold border border-champagne/50 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-gold-deep" />
            <span>View Live Storefront</span>
          </button>

          <button
            onClick={() => {
              adminLogout();
              navigate('/admin/login');
            }}
            className="w-full py-2.5 px-3 rounded-xl hover:bg-rose-50 text-rose-600 flex items-center justify-center gap-2 transition-colors font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout Administrator</span>
          </button>
        </div>
      </aside>

      {/* ================= MATERIAL DESIGN 3: MOBILE DRAWER ================= */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto border-r border-champagne/50">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-champagne/50">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-charcoal">SS ENTERPRISES</span>
                  <span className="w-2 h-2 rounded-full bg-gold" />
                </div>
                <button
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-1.5 text-charcoal-soft hover:text-charcoal cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="py-4 space-y-1.5 text-xs font-semibold">
                {[
                  { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
                  { id: 'products', label: 'All Products', icon: Package, count: totalProductsCount },
                  { id: 'add-product', label: 'Add New Product', icon: PlusCircle },
                  { id: 'inventory', label: 'Inventory Control', icon: Boxes, badge: lowStockCount > 0 ? `${lowStockCount} Low` : undefined },
                  { id: 'pricing', label: 'Price Management', icon: IndianRupee },
                  { id: 'payments', label: 'Payment Settings', icon: CreditCard },
                  { id: 'orders', label: 'Orders & Fulfillment', icon: ShoppingBag, count: pendingOrdersCount },
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as AdminTab);
                        setIsMobileSidebarOpen(false);
                      }}
                      className={`w-full px-4 py-3 rounded-2xl flex items-center justify-between transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-champagne-light text-gold-deep font-bold shadow-xs'
                          : 'text-charcoal-soft hover:text-charcoal hover:bg-ivory'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {typeof item.count === 'number' && (
                        <span className="text-[10px] font-mono bg-ivory px-2 py-0.5 rounded-full border border-champagne/50">
                          {item.count}
                        </span>
                      )}
                      {item.badge && (
                        <span className="text-[10px] font-bold bg-gold/15 text-gold-deep px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-champagne/50 space-y-2 text-xs">
              <button
                onClick={() => {
                  setIsMobileSidebarOpen(false);
                  navigate('/');
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-ivory hover:bg-champagne-light text-charcoal hover:text-gold-deep flex items-center justify-center gap-2 transition-colors font-semibold border border-champagne/50 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-gold-deep" />
                <span>View Live Storefront</span>
              </button>

              <button
                onClick={() => {
                  adminLogout();
                  navigate('/admin/login');
                }}
                className="w-full py-2.5 px-3 rounded-xl hover:bg-rose-50 text-rose-600 flex items-center justify-center gap-2 transition-colors font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout Administrator</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ADMIN MAIN CONTENT ================= */}
      <main className="flex-1 p-4 sm:p-8 lg:p-10 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto">
        
        {/* Top App Bar with Breadcrumb, Back Button, and Navigation Drawer Trigger */}
        <div className="bg-white rounded-3xl border border-champagne/50 p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl text-charcoal hover:bg-ivory border border-champagne/50 cursor-pointer"
                aria-label="Open navigation drawer"
              >
                <Menu className="w-5 h-5" />
              </button>

              <BackButton
                label={activeTab === 'dashboard' ? 'Back to Store' : 'Back to Overview'}
                onClick={() => {
                  if (activeTab === 'dashboard') {
                    navigate('/');
                  } else {
                    setActiveTab('dashboard');
                  }
                }}
              />

              <Breadcrumbs
                items={
                  activeTab === 'dashboard'
                    ? [{ label: 'Admin Portal' }, { label: 'Marketplace Overview' }]
                    : [
                        { label: 'Admin Portal', path: '/admin' },
                        { label: activeTab.replace('-', ' ') },
                      ]
                }
              />
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-black text-charcoal">
                {activeTab === 'dashboard' && 'Marketplace Overview'}
                {activeTab === 'products' && 'Product Management'}
                {activeTab === 'add-product' && 'Add New Product'}
                {activeTab === 'inventory' && 'Inventory Control & Stock Alerts'}
                {activeTab === 'pricing' && 'Price & M.R.P. Management'}
                {activeTab === 'payments' && 'Payment Receiving Settings (UPI & Bank)'}
                {activeTab === 'orders' && 'Customer Orders & Real-Time Tracking'}
              </h1>
              <p className="text-xs text-charcoal-soft mt-0.5">
                Authorized Single-Owner SS ENTERPRISES Operations Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-center flex-wrap">
            <span className="text-xs text-charcoal-soft bg-ivory px-3.5 py-2 rounded-xl border border-champagne/50 shadow-xs hidden sm:inline-block">
              Admin: <strong>{adminUser.name}</strong>
            </span>
            <button
              onClick={() => setActiveTab('add-product')}
              className="px-4 py-2.5 bg-charcoal hover:bg-gold-deep text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* ================= VIEW 1: DASHBOARD ================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            
            {/* Real-Time Operational & Financial Command Center (Interactive Cards) */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-charcoal flex items-center gap-2">
                    <Activity className="w-5 h-5 text-gold-deep" />
                    <span>Real-Time Business Telemetry</span>
                  </h2>
                  <p className="text-xs text-charcoal-soft">
                    Live revenue, active logistics pipelines, and basket metrics calculated from active orders
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-charcoal-soft hidden sm:inline-block">Filter Window:</span>
                  <div className="p-1 bg-white border border-champagne/50 rounded-xl flex text-xs shadow-xs">
                    {(['all', 'today', '7d', '30d'] as const).map((range) => (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setRevenueTimeframe(range)}
                        className={`px-2.5 py-1 rounded-lg font-bold transition-all text-[11px] ${
                          revenueTimeframe === range
                            ? 'bg-charcoal text-white shadow-xs'
                            : 'text-charcoal-soft hover:text-charcoal hover:bg-ivory'
                        }`}
                      >
                        {range === 'all' && 'All-Time'}
                        {range === 'today' && "Today's Live"}
                        {range === '7d' && 'Last 7 Days'}
                        {range === '30d' && 'Last 30 Days'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3 Interactive Primary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                
                {/* 1. TOTAL REVENUE CARD */}
                <div className="relative bg-gradient-to-br from-white to-ivory rounded-3xl border-2 border-gold/20 p-6 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full bg-champagne-light text-gold-deep text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                        <IndianRupee className="w-3 h-3" />
                        Total Revenue
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <ArrowUpRight className="w-3 h-3" />
                        Live Synced
                      </span>
                    </div>

                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl sm:text-4xl font-black text-charcoal font-['Plus_Jakarta_Sans',sans-serif] tabular-nums">
                          ₹{revenueAnalytics.displayedRevenue.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-[11px] text-charcoal-soft mt-1">
                        Across <strong>{revenueAnalytics.displayedOrdersCount}</strong> recorded customer orders ({revenueTimeframe.toUpperCase()})
                      </p>
                    </div>

                    {/* Progress Bar of Payment Breakdown */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-[10px] text-charcoal-soft font-medium">
                        <span>UPI: ₹{revenueAnalytics.upiTotal.toLocaleString('en-IN')}</span>
                        <span>COD: ₹{revenueAnalytics.codTotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-ivory-deep flex overflow-hidden">
                        <div
                          className="bg-charcoal"
                          style={{
                            width: `${revenueAnalytics.displayedRevenue > 0 ? (revenueAnalytics.upiTotal / revenueAnalytics.displayedRevenue) * 100 : 0}%`,
                          }}
                          title="UPI Revenue"
                        />
                        <div
                          className="bg-indigo-400"
                          style={{
                            width: `${revenueAnalytics.displayedRevenue > 0 ? (revenueAnalytics.cardTotal / revenueAnalytics.displayedRevenue) * 100 : 0}%`,
                          }}
                          title="Card Revenue"
                        />
                        <div
                          className="bg-emerald-400"
                          style={{
                            width: `${revenueAnalytics.displayedRevenue > 0 ? (revenueAnalytics.netBankTotal / revenueAnalytics.displayedRevenue) * 100 : 0}%`,
                          }}
                          title="NetBanking Revenue"
                        />
                        <div
                          className="bg-amber-400"
                          style={{
                            width: `${revenueAnalytics.displayedRevenue > 0 ? (revenueAnalytics.codTotal / revenueAnalytics.displayedRevenue) * 100 : 0}%`,
                          }}
                          title="COD Revenue"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-champagne/30 flex items-center justify-between">
                    <span className="text-[11px] text-charcoal-soft">
                      Delivered: <strong className="text-charcoal">₹{revenueAnalytics.deliveredRevenue.toLocaleString('en-IN')}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setAnalyticsDetailModal('revenue')}
                      className="text-xs font-bold text-gold-deep hover:text-charcoal flex items-center gap-1 group-hover:underline cursor-pointer"
                    >
                      <span>Breakdown</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 2. DAILY ACTIVE ORDERS CARD */}
                <div className="relative bg-gradient-to-br from-white to-ivory rounded-3xl border-2 border-blue-200 p-6 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                        <Truck className="w-3 h-3" />
                        Daily Active Orders
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        LIVE PIPELINE
                      </span>
                    </div>

                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl sm:text-4xl font-black text-charcoal font-['Plus_Jakarta_Sans',sans-serif] tabular-nums">
                          {dailyActiveOrdersCount}
                        </span>
                        <span className="text-xs font-semibold text-charcoal-soft">active packages</span>
                      </div>
                      <p className="text-[11px] text-charcoal-soft mt-1">
                        <strong>{pendingOrdersCount}</strong> requiring fulfillment or out for courier delivery
                      </p>
                    </div>

                    {/* Pipeline Breakdown Pills */}
                    <div className="grid grid-cols-3 gap-1.5 pt-1 text-[10px]">
                      <div className="p-1.5 rounded-lg bg-blue-50 border border-blue-100 text-center">
                        <span className="block font-bold text-blue-700">{activeOrdersBreakdown.confirmedCount + activeOrdersBreakdown.processingCount}</span>
                        <span className="text-charcoal-soft text-[9px]">Packing</span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-center">
                        <span className="block font-bold text-indigo-700">{activeOrdersBreakdown.shippedCount}</span>
                        <span className="text-charcoal-soft text-[9px]">In-Transit</span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-amber-50 border border-amber-100 text-center">
                        <span className="block font-bold text-amber-700">{activeOrdersBreakdown.outForDeliveryCount}</span>
                        <span className="text-charcoal-soft text-[9px]">Out Today</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-champagne/30 flex items-center justify-between">
                    <span className="text-[11px] text-charcoal-soft">
                      Delivered: <strong className="text-emerald-600">{activeOrdersBreakdown.deliveredCount}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setAnalyticsDetailModal('active-orders')}
                      className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group-hover:underline cursor-pointer"
                    >
                      <span>Pipeline Hub</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 3. AVERAGE ORDER VALUE (AOV) CARD */}
                <div className="relative bg-gradient-to-br from-white to-ivory rounded-3xl border-2 border-amber-200 p-6 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        Average Order Value (AOV)
                      </span>
                      <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                        ~{aovAnalytics.avgItemsPerCart} items/cart
                      </span>
                    </div>

                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl sm:text-4xl font-black text-charcoal font-['Plus_Jakarta_Sans',sans-serif] tabular-nums">
                          ₹{revenueAnalytics.displayedAov.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs font-semibold text-charcoal-soft">per checkout</span>
                      </div>
                      <p className="text-[11px] text-charcoal-soft mt-1">
                        Calculated from <strong>{revenueAnalytics.displayedOrdersCount}</strong> transactions
                      </p>
                    </div>

                    {/* Ticket Distribution Range */}
                    <div className="p-2.5 rounded-xl bg-ivory border border-champagne/40 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[10px] text-charcoal-soft block font-semibold">LOWEST ORDER</span>
                        <span className="font-mono font-bold text-charcoal text-xs">
                          ₹{aovAnalytics.minTicket.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="h-6 w-px bg-champagne/50" />
                      <div className="text-right">
                        <span className="text-[10px] text-charcoal-soft block font-semibold">HIGHEST TICKET</span>
                        <span className="font-mono font-bold text-gold-deep text-xs">
                          ₹{aovAnalytics.maxTicket.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-champagne/30 flex items-center justify-between">
                    <span className="text-[11px] text-charcoal-soft">
                      Savings Given: <strong className="text-charcoal">₹{aovAnalytics.totalCustomerSavings.toLocaleString('en-IN')}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setAnalyticsDetailModal('aov')}
                      className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1 group-hover:underline cursor-pointer"
                    >
                      <span>Basket Analysis</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Catalog & Inventory Statistics Grid */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal-soft mb-3">
                Warehouse & Catalog Metrics
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
                
                {/* Total Products */}
                <div className="bg-white rounded-2xl border border-champagne/40 p-4 shadow-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-soft block">
                    Total Products
                  </span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-xl sm:text-2xl font-black text-charcoal tabular-nums">
                      {totalProductsCount}
                    </span>
                    <Package className="w-4 h-4 text-gold-deep" />
                  </div>
                  <p className="text-[10px] text-charcoal-soft mt-0.5">9 categories</p>
                </div>

                {/* Published Products */}
                <div className="bg-white rounded-2xl border border-champagne/40 p-4 shadow-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-soft block">
                    Published
                  </span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-xl sm:text-2xl font-black text-emerald-600 tabular-nums">
                      {publishedCount}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </div>
                  <p className="text-[10px] text-charcoal-soft mt-0.5">On storefront</p>
                </div>

                {/* Total Stock Units */}
                <div className="bg-white rounded-2xl border border-champagne/40 p-4 shadow-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-soft block">
                    Stock Units
                  </span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-xl sm:text-2xl font-black text-charcoal tabular-nums">
                      {totalStockUnits.toLocaleString('en-IN')}
                    </span>
                    <Boxes className="w-4 h-4 text-gold-deep" />
                  </div>
                  <p className="text-[10px] text-charcoal-soft mt-0.5">In warehouse</p>
                </div>

                {/* Low Stock (< 10) */}
                <div className="bg-white rounded-2xl border border-champagne/40 p-4 shadow-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-soft block">
                    Low Stock (&le; 10)
                  </span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-xl sm:text-2xl font-black text-amber-600 tabular-nums">
                      {lowStockCount}
                    </span>
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                  </div>
                  <p className="text-[10px] text-amber-700 font-semibold mt-0.5">Restock alert</p>
                </div>

                {/* Out of Stock */}
                <div className="bg-white rounded-2xl border border-champagne/40 p-4 shadow-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-soft block">
                    Out of Stock
                  </span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-xl sm:text-2xl font-black text-rose-600 tabular-nums">
                      {outOfStockCount}
                    </span>
                    <XCircle className="w-4 h-4 text-rose-500" />
                  </div>
                  <p className="text-[10px] text-charcoal-soft mt-0.5">Unavailable</p>
                </div>

                {/* Total Orders */}
                <div className="bg-white rounded-2xl border border-champagne/40 p-4 shadow-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-soft block">
                    Total Orders
                  </span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-xl sm:text-2xl font-black text-gold-deep tabular-nums">
                      {orders.length}
                    </span>
                    <ShoppingBag className="w-4 h-4 text-gold-deep" />
                  </div>
                  <p className="text-[10px] text-charcoal-soft mt-0.5">All time</p>
                </div>

              </div>
            </div>

            {/* Quick Actions Strip */}
            <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-charcoal">Quick Administrator Operations</h3>
                <p className="text-xs text-charcoal-soft">Direct shortcuts to frequent marketplace tasks</p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => setActiveTab('add-product')}
                  className="px-3.5 py-2 bg-champagne-light hover:bg-charcoal text-gold-deep hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Add Product</span>
                </button>
                <button
                  onClick={() => setActiveTab('inventory')}
                  className="px-3.5 py-2 bg-champagne-light hover:bg-charcoal text-gold-deep hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Boxes className="w-3.5 h-3.5" />
                  <span>Update Stock</span>
                </button>
                <button
                  onClick={() => setActiveTab('pricing')}
                  className="px-3.5 py-2 bg-champagne-light hover:bg-charcoal text-gold-deep hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <IndianRupee className="w-3.5 h-3.5" />
                  <span>Adjust Prices</span>
                </button>
                <button
                  onClick={() => setActiveTab('payments')}
                  className="px-3.5 py-2 bg-champagne-light hover:bg-charcoal text-gold-deep hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Payment Gateways</span>
                </button>
                <button
                  onClick={resetToDefaultCatalog}
                  className="px-3.5 py-2 border border-champagne/50 hover:bg-ivory text-charcoal rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
                  title="Reset to 43 default products"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Standard 43</span>
                </button>
              </div>
            </div>

            {/* Low Stock Alerts & Recent Orders Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Low Stock Alerts */}
              <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-champagne/30">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <h3 className="text-sm font-bold text-charcoal">Inventory Alerts (&le; 10 Units)</h3>
                  </div>
                  <button
                    onClick={() => {
                      setFilterStockStatus('low');
                      setActiveTab('inventory');
                    }}
                    className="text-xs font-semibold text-gold-deep hover:underline"
                  >
                    View All in Inventory →
                  </button>
                </div>

                <div className="divide-y divide-champagne/30 max-h-72 overflow-y-auto">
                  {products
                    .filter((p) => p.stockCount <= 10)
                    .map((item) => (
                      <div key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.images[0]}
                            alt={item.name}
                            className="w-10 h-10 object-cover rounded-lg bg-ivory-deep shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-charcoal line-clamp-1">{item.name}</p>
                            <p className="text-[10px] text-charcoal-soft font-mono">SKU: {item.sku}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              item.stockCount === 0
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {item.stockCount} in Stock
                          </span>
                          <button
                            onClick={() => updateStock(item.id, item.stockCount + 25)}
                            className="px-2 py-1 bg-charcoal hover:bg-gold-deep text-white rounded text-[10px] font-bold"
                          >
                            +25 Units
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-champagne/30">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-gold-deep" />
                    <h3 className="text-sm font-bold text-charcoal">Recent Customer Orders</h3>
                  </div>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-gold-deep hover:underline"
                  >
                    Manage Orders →
                  </button>
                </div>

                <div className="divide-y divide-champagne/30 max-h-72 overflow-y-auto text-xs">
                  {orders.map((order) => (
                    <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-charcoal text-xs">
                            #{order.orderNumber}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              order.status === 'Delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="text-charcoal-soft mt-0.5">
                          {order.shippingAddress.fullName} · {order.items.length} items
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-charcoal tabular-nums">
                          ₹{order.totalAmount.toLocaleString('en-IN')}
                        </span>
                        <p className="text-[10px] text-charcoal-soft">{order.paymentMethod}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ================= VIEW 2: ALL PRODUCTS ================= */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs space-y-6">
            
            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="relative w-full md:w-80">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products by title, brand, SKU..."
                  className="w-full pl-9 pr-4 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/20"
                />
                <Search className="w-4 h-4 text-charcoal-soft absolute left-3 top-1/2 -translate-y-1/2" />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                {/* Category Filter */}
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal font-medium"
                >
                  <option value="all">All Departments</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {/* Status Filter */}
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal font-medium"
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published Only</option>
                  <option value="draft">Drafts Only</option>
                </select>

                <button
                  onClick={() => {
                    setSearchQuery('');
                    setFilterCategory('all');
                    setFilterStatus('all');
                  }}
                  className="px-3 py-2 border border-champagne/50 text-charcoal-soft hover:bg-ivory rounded-xl text-xs font-semibold"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {/* Products Data Table */}
            <div className="overflow-x-auto border border-champagne/50 rounded-2xl">
              <table className="w-full text-left text-xs divide-y divide-champagne/50">
                <thead className="bg-ivory text-charcoal-soft font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-3">SKU</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Selling Price</th>
                    <th className="py-3 px-3">Stock</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-champagne/30 bg-white">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-ivory/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-10 h-10 object-cover rounded-xl bg-ivory-deep shrink-0 border border-champagne/30"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=100&q=80';
                            }}
                          />
                          <div>
                            <span className="text-[10px] font-bold text-gold-deep uppercase">
                              {p.brand}
                            </span>
                            <p className="font-semibold text-charcoal line-clamp-1 max-w-xs">
                              {p.name}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-mono text-charcoal-soft font-semibold">
                        {p.sku || 'N/A'}
                      </td>

                      <td className="py-3 px-3 capitalize text-charcoal-soft">
                        {p.category.replace('-', ' ')}
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-bold text-charcoal tabular-nums">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-charcoal-soft line-through tabular-nums">
                            ₹{p.originalPrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <span className="text-[10px] text-emerald-600 font-semibold">
                          {p.discountPercentage}% off
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            p.stockCount === 0
                              ? 'bg-rose-100 text-rose-800'
                              : p.stockCount <= 10
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {p.stockCount} units
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => togglePublishProduct(p.id)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all flex items-center gap-1 ${
                            p.status === 'published'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-ivory-deep text-charcoal-soft border border-champagne/50'
                          }`}
                          title="Click to toggle visibility on customer store"
                        >
                          {p.status === 'published' ? (
                            <>
                              <Eye className="w-3 h-3 text-emerald-600" />
                              <span>Published</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3 text-charcoal-soft" />
                              <span>Draft</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setEditingProduct(p)}
                            className="p-1.5 text-charcoal-soft hover:text-gold-deep hover:bg-champagne-light/60 rounded-lg transition-colors"
                            title="Edit Product"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingProductId(p.id)}
                            className="p-1.5 text-charcoal-soft hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-charcoal-soft">
              Showing {filteredProducts.length} of {totalProductsCount} marketplace products
            </p>
          </div>
        )}

        {/* ================= VIEW 3: ADD NEW PRODUCT ================= */}
        {activeTab === 'add-product' && (
          <div className="bg-white rounded-3xl border border-champagne/40 p-6 sm:p-10 shadow-xs max-w-4xl space-y-6">
            <div>
              <h2 className="text-lg font-bold text-charcoal">Add New Marketplace Product</h2>
              <p className="text-xs text-charcoal-soft">
                All changes reflect directly across category, search, and home listings.
              </p>
            </div>

            <form onSubmit={handleAddProductSubmit} className="space-y-6 text-xs">
              
              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-charcoal mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={newProd.name}
                    onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                    placeholder="e.g. Pure Zari Banarasi Handloom Saree"
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-charcoal mb-1">Brand Name *</label>
                  <input
                    type="text"
                    required
                    value={newProd.brand}
                    onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                    placeholder="e.g. Kalyan Textiles"
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal"
                  />
                </div>

                <div>
                  <label className="block font-bold text-charcoal mb-1">Category *</label>
                  <select
                    value={newProd.category}
                    onChange={(e) => setNewProd({ ...newProd, category: e.target.value as CategoryId })}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal font-medium"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-charcoal mb-1">Product SKU</label>
                  <input
                    type="text"
                    value={newProd.sku}
                    onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                    placeholder="Auto-generated if left empty (e.g. SSE-WOM-901)"
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-charcoal mb-1">Initial Stock Units *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newProd.stockCount}
                    onChange={(e) => setNewProd({ ...newProd, stockCount: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal font-mono"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="p-4 rounded-2xl bg-ivory border border-champagne/40 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-charcoal mb-1">Selling Price (₹ INR) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newProd.price}
                    onChange={(e) => setNewProd({ ...newProd, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-white border border-champagne/50 rounded-xl text-charcoal font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-charcoal mb-1">Original Price / M.R.P. (₹ INR) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newProd.originalPrice}
                    onChange={(e) => setNewProd({ ...newProd, originalPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-white border border-champagne/50 rounded-xl text-charcoal font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-charcoal mb-1">Calculated Discount</label>
                  <div className="px-3.5 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-bold">
                    {newProd.originalPrice > newProd.price
                      ? `${Math.round(((newProd.originalPrice - newProd.price) / newProd.originalPrice) * 100)}% Discount`
                      : '0% (At MRP)'}
                  </div>
                </div>
              </div>

              {/* Product Images */}
              <div className="space-y-3">
                <label className="block font-bold text-charcoal">Product Image URL(s) *</label>
                <input
                  type="url"
                  required
                  value={newProd.image1}
                  onChange={(e) => setNewProd({ ...newProd, image1: e.target.value })}
                  placeholder="Primary High-Resolution Image URL (https://...)"
                  className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal text-xs font-mono"
                />
                <input
                  type="url"
                  value={newProd.image2}
                  onChange={(e) => setNewProd({ ...newProd, image2: e.target.value })}
                  placeholder="Secondary Angle Image URL (Optional)"
                  className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal text-xs font-mono"
                />
              </div>

              {/* Variants */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-charcoal mb-1">Sizes (Comma separated)</label>
                  <input
                    type="text"
                    value={newProd.sizes}
                    onChange={(e) => setNewProd({ ...newProd, sizes: e.target.value })}
                    placeholder="S, M, L, XL or 7 UK, 8 UK"
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal"
                  />
                </div>

                <div>
                  <label className="block font-bold text-charcoal mb-1">Colors (Comma separated)</label>
                  <input
                    type="text"
                    value={newProd.colors}
                    onChange={(e) => setNewProd({ ...newProd, colors: e.target.value })}
                    placeholder="Royal Violet, Obsidian Black, Gold"
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block font-bold text-charcoal mb-1">Product Description</label>
                <textarea
                  rows={3}
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                  placeholder="Detailed description of craftsmanship, features, and materials..."
                  className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal resize-none"
                />
              </div>

              {/* Status Toggle */}
              <div className="flex items-center gap-4 pt-2">
                <span className="font-bold text-charcoal">Initial Visibility:</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="newStatus"
                    checked={newProd.status === 'published'}
                    onChange={() => setNewProd({ ...newProd, status: 'published' })}
                    className="text-gold-deep"
                  />
                  <span>Published (Visible to Customers)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="newStatus"
                    checked={newProd.status === 'draft'}
                    onChange={() => setNewProd({ ...newProd, status: 'draft' })}
                    className="text-gold-deep"
                  />
                  <span>Draft (Hidden)</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-4 border-t border-champagne/30">
                <button
                  type="submit"
                  className="px-6 py-3 bg-charcoal hover:bg-gold-deep text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-colors"
                >
                  Save & Publish Product
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="px-6 py-3 border border-champagne/50 text-charcoal font-semibold text-xs rounded-xl"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        )}

        {/* ================= VIEW 4: INVENTORY CONTROL ================= */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            
            {/* Inventory KPI Strips */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-3xl border border-champagne/50 p-5 shadow-xs">
                <span className="text-[11px] font-bold uppercase text-charcoal-soft">Total Physical Units</span>
                <p className="text-2xl font-black text-charcoal mt-1 tabular-nums">
                  {totalStockUnits.toLocaleString('en-IN')} Units
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-champagne/50 p-5 shadow-xs">
                <span className="text-[11px] font-bold uppercase text-amber-600">Low Stock Alert (&le; 10)</span>
                <p className="text-2xl font-black text-amber-600 mt-1 tabular-nums">
                  {lowStockCount} Products
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-champagne/50 p-5 shadow-xs">
                <span className="text-[11px] font-bold uppercase text-rose-600">Out of Stock (0 Units)</span>
                <p className="text-2xl font-black text-rose-600 mt-1 tabular-nums">
                  {outOfStockCount} Products
                </p>
              </div>
            </div>

            {/* Inventory Table Card */}
            <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs space-y-4">
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search inventory by title or SKU..."
                    className="w-full pl-9 pr-4 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal"
                  />
                  <Search className="w-4 h-4 text-charcoal-soft absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setFilterStockStatus('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      filterStockStatus === 'all' ? 'bg-charcoal text-white' : 'bg-ivory-deep text-charcoal'
                    }`}
                  >
                    All Stock
                  </button>
                  <button
                    onClick={() => setFilterStockStatus('low')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      filterStockStatus === 'low' ? 'bg-amber-500 text-white' : 'bg-ivory-deep text-charcoal'
                    }`}
                  >
                    Low Stock Only
                  </button>
                  <button
                    onClick={() => setFilterStockStatus('out')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      filterStockStatus === 'out' ? 'bg-rose-500 text-white' : 'bg-ivory-deep text-charcoal'
                    }`}
                  >
                    Out of Stock Only
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto border border-champagne/50 rounded-2xl">
                <table className="w-full text-left text-xs divide-y divide-champagne/50">
                  <thead className="bg-ivory text-charcoal-soft font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Item Details</th>
                      <th className="py-3 px-3">SKU</th>
                      <th className="py-3 px-3">Price</th>
                      <th className="py-3 px-3">Available Quantity</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-4 text-right">Manual Stock Adjust</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-champagne/30 bg-white">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-ivory/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="w-10 h-10 object-cover rounded-xl bg-ivory-deep shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-charcoal line-clamp-1 max-w-xs">{p.name}</p>
                              <span className="text-[10px] text-charcoal-soft capitalize">{p.category}</span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-3 font-mono font-semibold text-charcoal">
                          {p.sku}
                        </td>

                        <td className="py-3 px-3 font-bold text-charcoal tabular-nums">
                          ₹{p.price.toLocaleString('en-IN')}
                        </td>

                        <td className="py-3 px-3 font-bold text-charcoal tabular-nums text-sm">
                          {p.stockCount}
                        </td>

                        <td className="py-3 px-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              p.stockCount === 0
                                ? 'bg-rose-100 text-rose-800'
                                : p.stockCount <= 10
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {p.stockCount === 0
                              ? 'Out of Stock'
                              : p.stockCount <= 10
                              ? 'Low Stock Alert'
                              : 'Healthy Stock'}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => updateStock(p.id, p.stockCount - 1)}
                              disabled={p.stockCount === 0}
                              className="px-2 py-1 bg-ivory-deep hover:bg-champagne/50 text-charcoal rounded font-bold"
                            >
                              -1
                            </button>
                            <button
                              onClick={() => updateStock(p.id, p.stockCount + 1)}
                              className="px-2 py-1 bg-ivory-deep hover:bg-champagne/50 text-charcoal rounded font-bold"
                            >
                              +1
                            </button>
                            <button
                              onClick={() => updateStock(p.id, p.stockCount + 20)}
                              className="px-2 py-1 bg-charcoal hover:bg-gold-deep text-white rounded text-[10px] font-bold ml-1"
                            >
                              +20
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>

          </div>
        )}

        {/* ================= VIEW 5: PRICE MANAGEMENT ================= */}
        {activeTab === 'pricing' && (
          <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-bold text-charcoal">Price & M.R.P. Management</h2>
              <p className="text-xs text-charcoal-soft">
                Update selling prices and original M.R.P. in Indian Rupees (₹). Updated prices propagate immediately across the entire customer store.
              </p>
            </div>

            <div className="overflow-x-auto border border-champagne/50 rounded-2xl">
              <table className="w-full text-left text-xs divide-y divide-champagne/50">
                <thead className="bg-ivory text-charcoal-soft font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-3">SKU</th>
                    <th className="py-3 px-3">Selling Price (₹)</th>
                    <th className="py-3 px-3">Original M.R.P. (₹)</th>
                    <th className="py-3 px-3">Discount %</th>
                    <th className="py-3 px-4 text-right">Quick Price Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-champagne/30 bg-white">
                  {filteredProducts.map((p) => {
                    const edit = priceEdits[p.id] || { price: p.price, originalPrice: p.originalPrice };
                    const isModified = edit.price !== p.price || edit.originalPrice !== p.originalPrice;

                    return (
                      <tr key={p.id} className="hover:bg-ivory/70 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-charcoal line-clamp-1 max-w-xs">{p.name}</p>
                          <span className="text-[10px] text-charcoal-soft capitalize">{p.brand}</span>
                        </td>

                        <td className="py-3 px-3 font-mono font-semibold text-charcoal-soft">
                          {p.sku}
                        </td>

                        <td className="py-3 px-3">
                          <input
                            type="number"
                            min="1"
                            value={edit.price}
                            onChange={(e) =>
                              setPriceEdits({
                                ...priceEdits,
                                [p.id]: { ...edit, price: Number(e.target.value) },
                              })
                            }
                            className="w-24 px-2.5 py-1.5 bg-ivory border border-champagne/50 rounded-lg text-xs font-bold text-charcoal focus:outline-none focus:ring-1 focus:ring-gold"
                          />
                        </td>

                        <td className="py-3 px-3">
                          <input
                            type="number"
                            min="1"
                            value={edit.originalPrice}
                            onChange={(e) =>
                              setPriceEdits({
                                ...priceEdits,
                                [p.id]: { ...edit, originalPrice: Number(e.target.value) },
                              })
                            }
                            className="w-24 px-2.5 py-1.5 bg-ivory border border-champagne/50 rounded-lg text-xs font-bold text-charcoal focus:outline-none focus:ring-1 focus:ring-gold"
                          />
                        </td>

                        <td className="py-3 px-3 font-bold text-emerald-600">
                          {edit.originalPrice > edit.price
                            ? `${Math.round(((edit.originalPrice - edit.price) / edit.originalPrice) * 100)}%`
                            : '0%'}
                        </td>

                        <td className="py-3 px-4 text-right">
                          {isModified ? (
                            <button
                              onClick={() => handleInlinePriceSave(p.id)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1 ml-auto shadow-xs"
                            >
                              <Save className="w-3 h-3" />
                              <span>Apply Price</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-charcoal-soft">Current Price</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ================= VIEW 6: PAYMENT SETTINGS ================= */}
        {activeTab === 'payments' && (
          <div className="space-y-8 max-w-4xl">
            
            {/* Header info */}
            <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs space-y-2">
              <h2 className="text-lg font-bold text-charcoal">Payment Details Management</h2>
              <p className="text-xs text-charcoal-soft leading-relaxed">
                Configure your official SS ENTERPRISES payment receiving accounts. Only payment methods explicitly enabled below will be offered to customers during checkout.
              </p>
            </div>

            {/* UPI & QR Code Settings */}
            <div className="bg-white rounded-3xl border border-champagne/40 p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-champagne/30">
                <div className="flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-gold-deep" />
                  <h3 className="text-sm sm:text-base font-bold text-charcoal">
                    UPI Payment & Custom QR Code
                  </h3>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-charcoal cursor-pointer">
                  <input
                    type="checkbox"
                    checked={upiForm.isEnabled}
                    onChange={(e) => setUpiForm({ ...upiForm, isEnabled: e.target.checked })}
                    className="rounded text-gold-deep"
                  />
                  <span>Enable UPI at Checkout</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start text-xs">
                {/* Form fields (8 cols) */}
                <div className="md:col-span-8 space-y-4">
                  <div>
                    <label className="block font-bold text-charcoal mb-1">UPI ID (VPA) *</label>
                    <input
                      type="text"
                      value={upiForm.upiId}
                      onChange={(e) => setUpiForm({ ...upiForm, upiId: e.target.value })}
                      placeholder="e.g. ssen.business@okaxis"
                      className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl font-mono text-xs font-bold text-charcoal"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-charcoal mb-1">UPI Display Name *</label>
                    <input
                      type="text"
                      value={upiForm.displayName}
                      onChange={(e) => setUpiForm({ ...upiForm, displayName: e.target.value })}
                      placeholder="SS ENTERPRISES"
                      className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-charcoal mb-1">Customer Instructions</label>
                    <textarea
                      rows={2}
                      value={upiForm.instructions}
                      onChange={(e) => setUpiForm({ ...upiForm, instructions: e.target.value })}
                      className="w-full px-3.5 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal resize-none"
                    />
                  </div>
                </div>

                {/* QR Code Preview & Upload (4 cols) */}
                <div className="md:col-span-4 flex flex-col items-center p-4 rounded-2xl bg-ivory border border-champagne/50 text-center">
                  <p className="font-bold text-charcoal text-xs mb-2">Checkout QR Preview</p>
                  <div className="w-36 h-36 bg-white p-2 rounded-xl border border-champagne/50 shadow-xs mb-3 flex items-center justify-center overflow-hidden">
                    <img
                      src={upiForm.qrCodeUrl}
                      alt="UPI QR Code"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=ssen.business@okaxis';
                      }}
                    />
                  </div>

                  <input
                    ref={qrFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleQrFileUpload}
                    className="hidden"
                  />

                  <div className="flex flex-col gap-1.5 w-full">
                    <button
                      type="button"
                      onClick={() => qrFileInputRef.current?.click()}
                      className="w-full py-1.5 px-3 bg-charcoal hover:bg-gold-deep text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 shadow-xs"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload New QR</span>
                    </button>
                    <button
                      type="button"
                      onClick={removeQrCodeImage}
                      className="text-[10px] text-charcoal-soft hover:text-charcoal underline"
                    >
                      Reset to Dynamic QR
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bank Account Details */}
            <div className="bg-white rounded-3xl border border-champagne/40 p-6 sm:p-8 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-champagne/30">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-gold-deep" />
                  <h3 className="text-sm sm:text-base font-bold text-charcoal">
                    Official Bank Account Details
                  </h3>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-charcoal cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bankForm.isEnabled}
                    onChange={(e) => setBankForm({ ...bankForm, isEnabled: e.target.checked })}
                    className="rounded text-gold-deep"
                  />
                  <span>Enable NetBanking at Checkout</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-charcoal mb-1">Account Holder Name *</label>
                  <input
                    type="text"
                    value={bankForm.accountHolder}
                    onChange={(e) => setBankForm({ ...bankForm, accountHolder: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-charcoal mb-1">Bank Name *</label>
                  <input
                    type="text"
                    value={bankForm.bankName}
                    onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-charcoal mb-1">Account Number *</label>
                  <input
                    type="text"
                    value={bankForm.accountNumber}
                    onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-charcoal mb-1">IFSC Code *</label>
                  <input
                    type="text"
                    value={bankForm.ifscCode}
                    onChange={(e) => setBankForm({ ...bankForm, ifscCode: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal font-mono uppercase"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-charcoal mb-1">Branch Name</label>
                  <input
                    type="text"
                    value={bankForm.branchName}
                    onChange={(e) => setBankForm({ ...bankForm, branchName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-champagne/50 rounded-xl text-charcoal"
                  />
                </div>
              </div>
            </div>

            {/* Cash on Delivery Settings */}
            <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs flex items-center justify-between text-xs">
              <div>
                <h4 className="font-bold text-charcoal">Cash on Delivery (COD)</h4>
                <p className="text-charcoal-soft mt-0.5">Allows doorstep cash/UPI collection upon parcel arrival</p>
              </div>

              <label className="flex items-center gap-2 font-semibold text-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={codForm.isEnabled}
                  onChange={(e) => setCodForm({ ...codForm, isEnabled: e.target.checked })}
                  className="rounded text-gold-deep"
                />
                <span>Enable COD for Customers</span>
              </label>
            </div>

            {/* Save Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleSavePaymentSettings}
                className="px-6 py-3 bg-charcoal hover:bg-gold-deep text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-colors flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>Save All Payment Settings</span>
              </button>
            </div>

          </div>
        )}

        {/* ================= VIEW 7: ORDERS & FULFILLMENT ================= */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl border border-champagne/40 p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-champagne/30">
              <div>
                <h2 className="text-lg font-bold text-charcoal">Orders & Fulfillment Pipeline</h2>
                <p className="text-xs text-charcoal-soft">
                  Manage shipping status for all customer purchases. Status changes immediately sync with customer tracking.
                </p>
              </div>
              <span className="text-xs font-bold bg-champagne-light text-gold-deep px-3 py-1 rounded-xl">
                {orders.length} Total Orders
              </span>
            </div>

            <div className="overflow-x-auto border border-champagne/50 rounded-2xl">
              <table className="w-full text-left text-xs divide-y divide-champagne/50">
                <thead className="bg-ivory text-charcoal-soft font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Order ID & Date</th>
                    <th className="py-3 px-3">Customer</th>
                    <th className="py-3 px-3">Items</th>
                    <th className="py-3 px-3">Amount & Payment</th>
                    <th className="py-3 px-3">Current Status</th>
                    <th className="py-3 px-4 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-champagne/30 bg-white">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-ivory/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-mono font-bold text-charcoal">#{o.orderNumber}</p>
                        <p className="text-[10px] text-charcoal-soft">{o.date}</p>
                      </td>

                      <td className="py-3.5 px-3">
                        <p className="font-bold text-charcoal">{o.shippingAddress.fullName}</p>
                        <p className="text-[10px] text-charcoal-soft">
                          {o.shippingAddress.city} ({o.shippingAddress.pincode})
                        </p>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="font-semibold text-charcoal">{o.items.length} items</span>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="font-bold text-charcoal tabular-nums">
                          ₹{o.totalAmount.toLocaleString('en-IN')}
                        </span>
                        <p className="text-[10px] text-charcoal-soft">{o.paymentMethod}</p>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            o.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : o.status === 'Shipped' || o.status === 'Out for Delivery'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            value={o.status}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value as any)}
                            className="bg-ivory border border-champagne/50 rounded-lg text-xs font-semibold text-charcoal px-2 py-1 cursor-pointer"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                          </select>

                          {o.status !== 'Delivered' && (
                            <button
                              onClick={() => simulateNextMilestone(o.id)}
                              className="px-2 py-1 bg-charcoal hover:bg-gold-deep text-white rounded text-[10px] font-bold flex items-center gap-1 shadow-xs"
                              title="Advance to next courier milestone"
                            >
                              <Truck className="w-3 h-3" />
                              <span>Advance</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* ================= EDIT PRODUCT MODAL ================= */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setEditingProduct(null)}
          />
          <div className="relative bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto space-y-4 animate-in fade-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-champagne/30">
              <h3 className="text-base font-bold text-charcoal">
                Edit Product: {editingProduct.name}
              </h3>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-1 text-charcoal-soft hover:text-charcoal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditProductSubmit} className="space-y-4">
              <div>
                <label className="block font-bold text-charcoal mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-charcoal mb-1">Brand</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.brand}
                    onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-charcoal mb-1">Category</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value as CategoryId })}
                    className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-charcoal mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-charcoal mb-1">Original M.R.P. (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editingProduct.originalPrice}
                    onChange={(e) => setEditingProduct({ ...editingProduct, originalPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-charcoal mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editingProduct.stockCount}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stockCount: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-charcoal mb-1">SKU</label>
                  <input
                    type="text"
                    value={editingProduct.sku || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-charcoal mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl"
                />
              </div>

              <div className="flex items-center gap-4">
                <span className="font-bold text-charcoal">Visibility:</span>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="editStatus"
                    checked={editingProduct.status === 'published'}
                    onChange={() => setEditingProduct({ ...editingProduct, status: 'published' })}
                    className="text-gold-deep"
                  />
                  <span>Published</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="editStatus"
                    checked={editingProduct.status === 'draft'}
                    onChange={() => setEditingProduct({ ...editingProduct, status: 'draft' })}
                    className="text-gold-deep"
                  />
                  <span>Draft</span>
                </label>
              </div>

              <div className="flex gap-2 pt-3 border-t border-champagne/30">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-charcoal hover:bg-gold-deep text-white font-bold rounded-xl shadow-xs"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2.5 border border-champagne/50 text-charcoal rounded-xl font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {deletingProductId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setDeletingProductId(null)}
          />
          <div className="relative bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl z-10 text-center space-y-4 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-charcoal">Confirm Product Deletion</h3>
            <p className="text-xs text-charcoal-soft leading-relaxed">
              Are you sure you want to remove this product from SS ENTERPRISES? It will be removed immediately from customer listings.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  deleteProduct(deletingProductId);
                  setDeletingProductId(null);
                }}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl"
              >
                Yes, Delete Product
              </button>
              <button
                type="button"
                onClick={() => setDeletingProductId(null)}
                className="px-4 py-2.5 border border-champagne/50 text-charcoal text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= INTERACTIVE MODAL 1: REVENUE DEEP DIVE ================= */}
      {analyticsDetailModal === 'revenue' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setAnalyticsDetailModal(null)}
          />
          <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto space-y-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-champagne/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-champagne-light text-gold-deep flex items-center justify-center">
                  <IndianRupee className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-charcoal">
                    Revenue & Gateway Invoicing Breakdown
                  </h3>
                  <p className="text-xs text-charcoal-soft">
                    Live gross marketplace collections calculated from {orders.length} order transactions
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAnalyticsDetailModal(null)}
                className="p-1.5 text-charcoal-soft hover:text-charcoal rounded-lg hover:bg-ivory-deep"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Big Stat Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-champagne-light/50 border border-gold/20">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold-deep block">
                  Total Gross Revenue
                </span>
                <span className="text-2xl font-black text-charcoal font-['Plus_Jakarta_Sans',sans-serif] tabular-nums mt-1 block">
                  ₹{revenueAnalytics.displayedRevenue.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-charcoal-soft">{orders.length} transactions</span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                  Realized (Delivered)
                </span>
                <span className="text-2xl font-black text-emerald-700 font-['Plus_Jakarta_Sans',sans-serif] tabular-nums mt-1 block">
                  ₹{revenueAnalytics.deliveredRevenue.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-emerald-600">Settled funds</span>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 block">
                  Pending / In-Transit
                </span>
                <span className="text-2xl font-black text-blue-700 font-['Plus_Jakarta_Sans',sans-serif] tabular-nums mt-1 block">
                  ₹{revenueAnalytics.inTransitRevenue.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-blue-600">En route to customers</span>
              </div>
            </div>

            {/* Payment Method Distribution */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-soft flex items-center justify-between">
                <span>Collections by Payment Gateway</span>
                <span className="text-[11px] text-gold-deep font-semibold">100% Indian Multi-Option</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* UPI */}
                <div className="p-3.5 rounded-xl border border-champagne/50 bg-white space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gold-deep flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5" />
                      UPI & QR (Instant)
                    </span>
                    <span className="font-mono font-bold text-charcoal">
                      ₹{revenueAnalytics.upiTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-ivory-deep overflow-hidden">
                    <div
                      className="h-full bg-charcoal"
                      style={{
                        width: `${revenueAnalytics.displayedRevenue > 0 ? (revenueAnalytics.upiTotal / revenueAnalytics.displayedRevenue) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-charcoal-soft">
                    {orders.filter((o) => o.paymentMethod === 'UPI').length} orders · Google Pay, PhonePe, Paytm
                  </span>
                </div>

                {/* Cards */}
                <div className="p-3.5 rounded-xl border border-champagne/50 bg-white space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-indigo-700 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5" />
                      RuPay / Debit / Credit Cards
                    </span>
                    <span className="font-mono font-bold text-charcoal">
                      ₹{revenueAnalytics.cardTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-ivory-deep overflow-hidden">
                    <div
                      className="h-full bg-indigo-500"
                      style={{
                        width: `${revenueAnalytics.displayedRevenue > 0 ? (revenueAnalytics.cardTotal / revenueAnalytics.displayedRevenue) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-charcoal-soft">
                    {orders.filter((o) => o.paymentMethod === 'Card').length} orders · RuPay, Visa, Mastercard
                  </span>
                </div>

                {/* NetBanking */}
                <div className="p-3.5 rounded-xl border border-champagne/50 bg-white space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-emerald-700 flex items-center gap-1.5">
                      <Boxes className="w-3.5 h-3.5" />
                      Direct Bank Transfer / NetBanking
                    </span>
                    <span className="font-mono font-bold text-charcoal">
                      ₹{revenueAnalytics.netBankTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-ivory-deep overflow-hidden">
                    <div
                      className="h-full bg-emerald-500"
                      style={{
                        width: `${revenueAnalytics.displayedRevenue > 0 ? (revenueAnalytics.netBankTotal / revenueAnalytics.displayedRevenue) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-charcoal-soft">
                    {orders.filter((o) => o.paymentMethod === 'NetBanking').length} orders · Direct IMPS/NEFT
                  </span>
                </div>

                {/* COD */}
                <div className="p-3.5 rounded-xl border border-champagne/50 bg-white space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-amber-700 flex items-center gap-1.5">
                      <IndianRupee className="w-3.5 h-3.5" />
                      Cash on Delivery (COD)
                    </span>
                    <span className="font-mono font-bold text-charcoal">
                      ₹{revenueAnalytics.codTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-ivory-deep overflow-hidden">
                    <div
                      className="h-full bg-amber-500"
                      style={{
                        width: `${revenueAnalytics.displayedRevenue > 0 ? (revenueAnalytics.codTotal / revenueAnalytics.displayedRevenue) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-charcoal-soft">
                    {orders.filter((o) => o.paymentMethod === 'COD').length} orders · Doorstep cash/QR collection
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Orders Invoices */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-soft">
                Recent Transaction Invoices
              </h4>
              <div className="divide-y divide-champagne/30 border border-champagne/50 rounded-2xl overflow-hidden max-h-48 overflow-y-auto">
                {orders.map((o) => (
                  <div key={o.id} className="p-3 bg-white flex items-center justify-between text-xs hover:bg-ivory">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-gold-deep">{o.orderNumber}</span>
                        <span className="text-[10px] bg-ivory-deep px-2 py-0.5 rounded text-charcoal-soft font-semibold">
                          {o.paymentMethod}
                        </span>
                      </div>
                      <p className="text-[11px] text-charcoal-soft mt-0.5">
                        {o.shippingAddress.fullName} · {o.date}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-charcoal block">
                        ₹{o.totalAmount.toLocaleString('en-IN')}
                      </span>
                      <span className={`text-[10px] font-bold ${
                        o.status === 'Delivered' ? 'text-emerald-600' : 'text-blue-600'
                      }`}>
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setAnalyticsDetailModal(null)}
                className="px-5 py-2.5 bg-charcoal text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Close Revenue Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= INTERACTIVE MODAL 2: ACTIVE ORDERS PIPELINE ================= */}
      {analyticsDetailModal === 'active-orders' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setAnalyticsDetailModal(null)}
          />
          <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto space-y-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-champagne/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-charcoal">
                    Daily Active Orders Logistics Pipeline
                  </h3>
                  <p className="text-xs text-charcoal-soft">
                    Real-time package transit milestones across SS ENTERPRISES courier sorting network
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAnalyticsDetailModal(null)}
                className="p-1.5 text-charcoal-soft hover:text-charcoal rounded-lg hover:bg-ivory-deep"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-Filter Tabs */}
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { id: 'all-active', label: `All Active (${dailyActiveOrdersCount})` },
                { id: 'processing', label: `Processing & Packed (${activeOrdersBreakdown.confirmedCount + activeOrdersBreakdown.processingCount})` },
                { id: 'shipped', label: `In-Transit (${activeOrdersBreakdown.shippedCount})` },
                { id: 'out', label: `Out for Delivery (${activeOrdersBreakdown.outForDeliveryCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveOrderCategory(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    activeOrderCategory === tab.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-ivory-deep text-charcoal-soft hover:bg-champagne/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Active Orders Cards */}
            <div className="space-y-3">
              {activeOrdersBreakdown.filteredActiveList.length > 0 ? (
                activeOrdersBreakdown.filteredActiveList.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-2xl border border-champagne/50 bg-white hover:border-blue-300 transition-all space-y-3 shadow-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-charcoal text-sm">
                            {order.orderNumber}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            order.status === 'Confirmed'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : order.status === 'Processing'
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                              : order.status === 'Shipped'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-charcoal-soft mt-0.5">
                          Recipient: <strong className="text-charcoal">{order.shippingAddress.fullName}</strong> ({order.shippingAddress.city}, {order.shippingAddress.state})
                        </p>
                      </div>

                      <div className="text-right sm:shrink-0">
                        <span className="font-mono font-bold text-gold-deep text-sm block">
                          ₹{order.totalAmount.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-charcoal-soft">
                          Est. Delivery: {order.estimatedDelivery}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-champagne/30 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-charcoal-soft">
                        {order.items.length} item(s) · {order.items.map((i) => i.productName).join(', ').slice(0, 40)}...
                      </span>

                      <button
                        type="button"
                        onClick={() => simulateNextMilestone(order.id)}
                        className="px-3 py-1 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1"
                      >
                        <Truck className="w-3 h-3" />
                        <span>Simulate Next Courier Scan</span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-charcoal-soft bg-ivory rounded-2xl border border-champagne/50">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p className="font-bold text-charcoal text-xs">No pending orders in this specific filter.</p>
                  <p className="text-[11px] text-charcoal-soft mt-1">All packages have been dispatched and milestone scanned.</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-champagne/30">
              <button
                type="button"
                onClick={() => {
                  setAnalyticsDetailModal(null);
                  setActiveTab('orders');
                }}
                className="text-xs font-bold text-gold-deep hover:underline"
              >
                Go to Full Orders & Tracking Screen →
              </button>

              <button
                type="button"
                onClick={() => setAnalyticsDetailModal(null)}
                className="px-5 py-2.5 bg-charcoal text-white text-xs font-bold rounded-xl"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= INTERACTIVE MODAL 3: AOV & BASKET ANALYSIS ================= */}
      {analyticsDetailModal === 'aov' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setAnalyticsDetailModal(null)}
          />
          <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto space-y-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-champagne/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-charcoal">
                    Average Order Value (AOV) & Basket Economics
                  </h3>
                  <p className="text-xs text-charcoal-soft">
                    Customer transaction ticket sizes and cart volume analytics
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAnalyticsDetailModal(null)}
                className="p-1.5 text-charcoal-soft hover:text-charcoal rounded-lg hover:bg-ivory-deep"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Key Basket Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                  Current AOV
                </span>
                <span className="text-xl font-black text-charcoal font-['Plus_Jakarta_Sans',sans-serif] tabular-nums mt-1 block">
                  ₹{revenueAnalytics.displayedAov.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-amber-700 font-medium">Per customer order</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-champagne-light/60 border border-gold/20">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold-deep block">
                  Avg Cart Items
                </span>
                <span className="text-xl font-black text-gold-deep font-['Plus_Jakarta_Sans',sans-serif] tabular-nums mt-1 block">
                  {aovAnalytics.avgItemsPerCart} units
                </span>
                <span className="text-[10px] text-charcoal-soft">{aovAnalytics.totalItemsSold} items sold</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                  Highest Ticket
                </span>
                <span className="text-xl font-black text-emerald-700 font-['Plus_Jakarta_Sans',sans-serif] tabular-nums mt-1 block">
                  ₹{aovAnalytics.maxTicket.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-emerald-600">Peak cart size</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-ivory border border-champagne/50">
                <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-soft block">
                  Savings Granted
                </span>
                <span className="text-xl font-black text-charcoal font-['Plus_Jakarta_Sans',sans-serif] tabular-nums mt-1 block">
                  ₹{aovAnalytics.totalCustomerSavings.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-charcoal-soft">M.R.P. discounts</span>
              </div>
            </div>

            {/* Indian E-Commerce AOV Strategies */}
            <div className="p-4 rounded-2xl bg-ivory border border-champagne/50 space-y-2 text-xs">
              <span className="font-bold text-charcoal flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Marketplace Optimization Insights
              </span>
              <ul className="space-y-1 text-charcoal-soft text-[11px] list-disc list-inside">
                <li>Free shipping threshold set at <strong>₹499</strong> incentivizes adding complementary essentials.</li>
                <li>Instant UPI QR discounts and coupon code <strong>SSENTERPRISE20</strong> drive higher single-session checkout values.</li>
                <li>Cross-category recommendations on Product Details increase multi-category cart pairing.</li>
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setAnalyticsDetailModal(null)}
                className="px-5 py-2.5 bg-charcoal text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Close Basket Insights
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
