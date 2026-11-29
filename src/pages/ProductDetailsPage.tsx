import React, { useState, useMemo } from 'react';
import { useRouter } from '../router/RouterContext';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useNotification } from '../context/NotificationContext';
import { ProductCard } from '../components/ui/ProductCard';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import {
  Star,
  Heart,
  ShoppingBag,
  Zap,
  Truck,
  RotateCcw,
  ShieldCheck,
  Check,
  MapPin,
  Share2,
} from 'lucide-react';

export const ProductDetailsPage: React.FC = () => {
  const { params, navigate } = useRouter();
  const { publishedProducts, getProductById } = useProducts();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useNotification();

  const product = useMemo(() => {
    return getProductById(params.productId || '') || publishedProducts[0];
  }, [params.productId, getProductById, publishedProducts]);

  const [selectedImage, setSelectedImage] = useState<string>(product?.images[0] || '');
  const [selectedColor, setSelectedColor] = useState<string>(
    product?.colors.length > 0 ? product.colors[0].name : ''
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    product?.sizes && product.sizes.length > 0 ? product.sizes[0] : ''
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [pincode, setPincode] = useState<string>('122002');
  const [pincodeChecked, setPincodeChecked] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'delivery'>('overview');

  // Update selected image when product changes
  React.useEffect(() => {
    if (product) {
      setSelectedImage(product.images[0]);
      if (product.colors.length > 0) setSelectedColor(product.colors[0].name);
      if (product.sizes && product.sizes.length > 0) setSelectedSize(product.sizes[0]);
      setQuantity(1);
    }
  }, [product]);

  const isFavorited = product ? isInWishlist(product.id) : false;

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return publishedProducts.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  }, [product, publishedProducts]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-charcoal">Product Not Found</h2>
        <BackButton fallback="/products" label="Back to Marketplace" />
      </div>
    );
  }

  const handleAddToCart = () => {
    if (product.stockCount <= 0 || !product.inStock) {
      showToast('Sorry, this product is currently out of stock', 'error');
      return;
    }
    addToCart(product, quantity, selectedColor, selectedSize);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, selectedColor, selectedSize);
    navigate('/checkout');
  };

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.startsWith('122') && pincode.length === 6) {
      setPincodeChecked(true);
      showToast(`Express Delivery available to Gurugram PIN ${pincode} within 24 hours!`, 'success');
    } else if (pincode.length === 6 && /^\d+$/.test(pincode)) {
      setPincodeChecked(false);
      showToast(`Delivery is currently available exclusively in Gurugram (PIN 122xxx). Expanding soon!`, 'info');
    } else {
      showToast('Please enter a valid 6-digit PIN code (e.g. 122002)', 'error');
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Product link copied to clipboard!', 'info');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      
      {/* Navigation Bar with Back Button & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-champagne/50">
        <div className="flex items-center gap-3 flex-wrap">
          <BackButton fallback="/products" label="Back" />
          <Breadcrumbs
            items={[
              { label: 'All Products', path: '/products' },
              {
                label: product.category.replace('-', ' '),
                path: '/category',
                params: { categorySlug: product.category },
              },
              { label: product.name },
            ]}
          />
        </div>

        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-soft hover:text-gold-deep px-3 py-1.5 hover:bg-champagne-light rounded-xl transition-colors cursor-pointer self-start sm:self-auto border border-champagne/50"
          title="Share Product"
        >
          <Share2 className="w-3.5 h-3.5 text-gold-deep" />
          <span>Share</span>
        </button>
      </div>

      {/* Main PDP Grid: Gallery Left, Sticky Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left Column: Image Gallery (6 cols on lg) */}
        <div className="lg:col-span-6 flex flex-col-reverse md:flex-row gap-4">
          
          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto no-scrollbar shrink-0">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    selectedImage === img
                      ? 'border-gold shadow-md scale-102'
                      : 'border-champagne/50 hover:border-gold/50 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=150&q=80';
                    }}
                  />
                </button>
              ))}
            </div>
          )}

          {/* Main Large Image Display */}
          <div className="relative flex-1 aspect-4/3 md:aspect-square bg-white rounded-3xl overflow-hidden border border-champagne/50 shadow-xs flex items-center justify-center">
            <img
              src={selectedImage}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';
              }}
            />

            {/* Discount Ribbon */}
            {product.discountPercentage > 0 && (
              <span className="absolute top-4 left-4 bg-charcoal text-white text-xs font-bold px-3 py-1 rounded-md shadow-md">
                {product.discountPercentage}% OFF
              </span>
            )}

            {/* Quick Wishlist on PDP */}
            <button
              onClick={() => toggleWishlist(product)}
              className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-md shadow-md transition-all cursor-pointer ${
                isFavorited
                  ? 'bg-rose-50 text-rose-600 scale-110'
                  : 'bg-white/90 text-charcoal hover:text-rose-600 hover:bg-white'
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-rose-600 text-rose-600' : ''}`} />
            </button>
          </div>
        </div>

        {/* Right Column: Contiguous Purchase Module (6 cols on lg) */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Brand & Title */}
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-gold-deep">
                {product.brand}
              </span>
              <span className="text-champagne">·</span>
              <span className="text-xs text-charcoal-soft capitalize">{product.category.replace('-', ' ')}</span>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-charcoal leading-tight">
              {product.name}
            </h1>

            {/* Ratings & Reviews */}
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <div className="flex items-center gap-1.5 bg-gold/15 border border-gold/30 px-2.5 py-1 rounded-lg text-gold-deep font-bold text-xs">
                <Star className="w-3.5 h-3.5 fill-gold text-gold-deep" />
                <span>{product.rating}</span>
              </div>
              <span className="text-xs text-charcoal-soft font-medium">
                {product.reviewCount.toLocaleString('en-IN')} Verified Customer Reviews
              </span>
              <span className="text-champagne">·</span>
              <span className="text-xs text-gold-deep font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% Original
              </span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-champagne/50 shadow-xs space-y-2">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-2xl sm:text-3xl font-extrabold text-charcoal tabular-nums">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              <span className="text-base text-charcoal-soft/70 line-through tabular-nums">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-xs font-bold text-gold-deep bg-gold/15 px-2.5 py-0.5 rounded-md">
                Save ₹{(product.originalPrice - product.price).toLocaleString('en-IN')} ({product.discountPercentage}% Off)
              </span>
            </div>
            <p className="text-[11px] text-charcoal-soft">
              Inclusive of all taxes · Eligible for Free Express Delivery
            </p>
          </div>

          {/* Color Selector */}
          {product.colors.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-charcoal flex items-center justify-between">
                <span>Color: <strong className="text-gold-deep">{selectedColor}</strong></span>
              </label>
              <div className="flex items-center gap-2.5">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color.name)}
                    className={`group relative p-1 rounded-full border-2 transition-all cursor-pointer ${
                      selectedColor === color.name ? 'border-gold scale-110' : 'border-transparent hover:border-champagne/50'
                    }`}
                    title={color.name}
                  >
                    <span
                      className="block w-6 h-6 rounded-full border border-black/10 shadow-xs"
                      style={{ backgroundColor: color.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-charcoal">Select Size:</span>
                <span className="text-gold-deep font-medium cursor-pointer hover:underline">Size Chart</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      selectedSize === size
                        ? 'bg-charcoal text-white shadow-xs'
                        : 'bg-white border border-champagne/50 text-charcoal hover:border-gold'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Stock Availability */}
          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center border border-champagne/50 rounded-xl bg-white shadow-xs">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2 text-charcoal hover:text-gold-deep font-bold text-sm cursor-pointer"
              >
                -
              </button>
              <span className="px-3 py-2 text-xs font-bold text-charcoal tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stockCount, q + 1))}
                className="px-3.5 py-2 text-charcoal hover:text-gold-deep font-bold text-sm cursor-pointer"
              >
                +
              </button>
            </div>

            <div className="text-xs">
              {product.inStock ? (
                <span className="text-gold-deep font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-gold-deep" />
                  In Stock ({product.stockCount} units available)
                </span>
              ) : (
                <span className="text-rose-600 font-semibold">Currently Out of Stock</span>
              )}
            </div>
          </div>

          {/* Action CTAs: Add to Cart & Buy Now */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className="py-3.5 px-6 rounded-xl bg-champagne-light hover:bg-charcoal text-gold-deep hover:text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer border border-gold/20"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>

            <button
              onClick={handleBuyNow}
              disabled={!product.inStock}
              className="py-3.5 px-6 rounded-xl bg-charcoal hover:bg-gold-deep text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer active:scale-98"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>Buy Now (Express)</span>
            </button>
          </div>

          {/* PIN Code Delivery Checker */}
          <div className="p-4 rounded-2xl bg-white border border-champagne/50 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal">
                <MapPin className="w-3.5 h-3.5 text-gold-deep" />
                <span>Gurugram Delivery & COD Availability</span>
              </div>
              <span className="text-[10px] bg-champagne-light text-gold-deep px-2 py-0.5 rounded-full font-bold">
                Gurugram Only
              </span>
            </div>
            
            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter Gurugram Pincode (e.g. 122002)"
                className="flex-1 px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-gold/20"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-charcoal text-white text-xs font-semibold rounded-xl hover:bg-black transition-colors cursor-pointer"
              >
                Check
              </button>
            </form>

            {pincodeChecked ? (
              <div className="text-xs text-charcoal-soft pt-1 space-y-1">
                <p className="flex items-center gap-1.5 text-gold-deep font-semibold">
                  <Check className="w-3.5 h-3.5" />
                  Express Delivery in Gurugram to PIN {pincode} within 24-48 Hours
                </p>
                <p className="text-[11px] text-charcoal-soft">
                  Cash on Delivery available in Gurugram · 7-Day Doorstep Replacement Guarantee
                </p>
              </div>
            ) : (
              <div className="text-xs text-gold-deep pt-1">
                <p className="font-semibold text-[11px]">
                  Delivery is currently available exclusively in Gurugram (PINs 122001 - 122505).
                </p>
              </div>
            )}
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs text-charcoal-soft">
            <div className="p-3 rounded-2xl bg-white border border-champagne/50 flex flex-col items-center">
              <ShieldCheck className="w-4 h-4 text-gold-deep mb-1" />
              <span className="font-semibold text-[11px] text-charcoal">100% Genuine</span>
            </div>
            <div className="p-3 rounded-2xl bg-white border border-champagne/50 flex flex-col items-center">
              <RotateCcw className="w-4 h-4 text-gold-deep mb-1" />
              <span className="font-semibold text-[11px] text-charcoal">7-Day Return</span>
            </div>
            <div className="p-3 rounded-2xl bg-white border border-champagne/50 flex flex-col items-center">
              <Truck className="w-4 h-4 text-gold-deep mb-1" />
              <span className="font-semibold text-[11px] text-charcoal">Free Shipping</span>
            </div>
          </div>

        </div>

      </div>

      {/* Tabs: Description, Key Features, Specifications */}
      <div className="bg-white rounded-3xl border border-champagne/50 p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex border-b border-champagne/50 gap-6 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 transition-colors relative cursor-pointer ${
              activeTab === 'overview'
                ? 'text-gold-deep'
                : 'text-charcoal-soft hover:text-charcoal'
            }`}
          >
            Product Overview & Features
            {activeTab === 'overview' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-charcoal" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('specs')}
            className={`pb-3 transition-colors relative cursor-pointer ${
              activeTab === 'specs'
                ? 'text-gold-deep'
                : 'text-charcoal-soft hover:text-charcoal'
            }`}
          >
            Technical Specifications
            {activeTab === 'specs' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-charcoal" />
            )}
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-6 max-w-3xl text-sm text-charcoal leading-relaxed">
            <p>{product.description}</p>

            <div>
              <h4 className="text-sm font-bold text-charcoal mb-3">Key Highlights:</h4>
              <ul className="space-y-2">
                {product.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-charcoal">
                    <Check className="w-4 h-4 text-gold-deep shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="max-w-2xl">
            <div className="divide-y divide-champagne/50 text-xs sm:text-sm">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} className="py-2.5 grid grid-cols-2 gap-4">
                  <span className="font-semibold text-charcoal-soft">{key}</span>
                  <span className="text-charcoal font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl sm:text-2xl font-bold text-charcoal">
              Similar Recommendations in {product.brand}
            </h3>
            <button
              onClick={() => navigate('/category', { categorySlug: product.category })}
              className="text-xs font-semibold text-gold-deep hover:underline cursor-pointer"
            >
              View More →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
