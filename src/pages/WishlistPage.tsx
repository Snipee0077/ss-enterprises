import React from 'react';
import { useRouter } from '../router/RouterContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';

export const WishlistPage: React.FC = () => {
  const { navigate } = useRouter();
  const { wishlist, removeFromWishlist, moveToCart, totalWishlistItems } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveAllToCart = () => {
    wishlist.forEach((item) => {
      addToCart(item.product, 1);
      removeFromWishlist(item.product.id);
    });
  };

  if (wishlist.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-champagne-light text-gold-deep flex items-center justify-center mx-auto mb-4 border border-champagne/50">
          <Heart className="w-10 h-10 fill-gold/20" />
        </div>
        <h2 className="text-2xl font-black text-charcoal">
          Your Wishlist is Empty
        </h2>
        <p className="text-xs sm:text-sm text-charcoal-soft mt-2 max-w-sm mx-auto">
          Explore products you love and click the heart icon on any product card to save them here.
        </p>
        <button
          onClick={() => navigate('/products')}
          className="mt-6 px-6 py-3 bg-charcoal hover:bg-gold-deep text-white text-xs font-bold rounded-xl shadow-md transition-colors cursor-pointer"
        >
          Explore Marketplace Now
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Navigation Breadcrumb & Back Button */}
      <div className="flex items-center gap-3 pb-3 border-b border-champagne/50 flex-wrap">
        <BackButton fallback="/products" label="Back to Marketplace" />
        <Breadcrumbs items={[{ label: 'Saved Wishlist' }]} />
      </div>

      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-champagne/50 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
            My Wishlist ({totalWishlistItems} {totalWishlistItems === 1 ? 'Item' : 'Items'})
          </h1>
          <p className="text-xs text-charcoal-soft mt-0.5">
            Saved items in your personal collection with real-time stock and price updates
          </p>
        </div>

        <button
          onClick={handleMoveAllToCart}
          className="px-4 py-2.5 bg-champagne-light hover:bg-charcoal text-gold-deep hover:text-white rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer border border-gold/20"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Move All to Cart</span>
        </button>
      </div>

      {/* Wishlist Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {wishlist.map(({ product }) => (
          <div
            key={product.id}
            className="group bg-white rounded-2xl border border-champagne/50 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
          >
            {/* Image box */}
            <div
              onClick={() => navigate('/product', { productId: product.id })}
              className="relative aspect-4/3 w-full bg-ivory overflow-hidden cursor-pointer"
            >
              <img
                src={product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80';
                }}
              />
              <span className="absolute top-2.5 left-2.5 bg-charcoal text-white text-[10px] font-bold px-2 py-0.5 rounded">
                {product.discountPercentage}% OFF
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFromWishlist(product.id);
                }}
                className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/80 hover:bg-white text-charcoal-soft hover:text-rose-600 shadow-xs transition-colors cursor-pointer"
                aria-label="Remove from wishlist"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Info */}
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold-deep">
                  {product.brand}
                </span>
                <h3
                  onClick={() => navigate('/product', { productId: product.id })}
                  className="text-xs sm:text-sm font-semibold text-charcoal hover:text-gold-deep line-clamp-2 mt-0.5 cursor-pointer"
                >
                  {product.name}
                </h3>
              </div>

              <div className="mt-3 pt-3 border-t border-champagne/50 flex items-center justify-between gap-2">
                <div>
                  <span className="text-sm sm:text-base font-bold text-charcoal tabular-nums">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  <p className="text-[10px] text-gold-deep font-semibold">
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </p>
                </div>

                <button
                  onClick={() => moveToCart(product.id)}
                  disabled={!product.inStock}
                  className="px-3 py-1.5 bg-charcoal hover:bg-gold-deep text-white text-xs font-semibold rounded-xl flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>To Cart</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
