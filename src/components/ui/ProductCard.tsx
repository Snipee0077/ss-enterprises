import React, { useState } from 'react';
import { Product } from '../../types';
import { Heart, Star, ShoppingBag, Check } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useRouter } from '../../router/RouterContext';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { navigate } = useRouter();

  const [imgSrc, setImgSrc] = useState(product.images[0]);
  const [isAddedAnim, setIsAddedAnim] = useState(false);

  const isFavorited = isInWishlist(product.id);

  const handleCardClick = () => {
    navigate('/product', { productId: product.id });
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1);
    setIsAddedAnim(true);
    setTimeout(() => setIsAddedAnim(false), 1500);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative bg-white rounded-2xl border border-champagne/50 overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* Product Image Box */}
      <div className="relative aspect-4/3 w-full bg-ivory overflow-hidden flex items-center justify-center">
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => {
            setImgSrc('https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80');
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Discount Badge on Image */}
        {product.discountPercentage > 0 && (
          <div className="absolute top-3 left-3 bg-charcoal text-white text-[11px] font-bold px-2.5 py-0.5 rounded-md shadow-xs">
            {product.discountPercentage}% OFF
          </div>
        )}

        {/* Wishlist Toggle Button */}
        <button
          onClick={handleWishlistClick}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all shadow-xs cursor-pointer ${
            isFavorited
              ? 'bg-rose-50 text-rose-600 scale-110'
              : 'bg-white/85 text-charcoal-soft hover:text-rose-600 hover:bg-white hover:scale-110'
          }`}
          aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className={`w-4 h-4 ${isFavorited ? 'fill-rose-600 text-rose-600' : ''}`} />
        </button>

        {/* In-Stock or Trending Indicator */}
        {product.isTrending && (
          <div className="absolute bottom-3 left-3 bg-gold-deep text-white text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider">
            Trending
          </div>
        )}
      </div>

      {/* Product Details Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Brand & Category */}
          <div className="flex items-center justify-between text-xs text-charcoal-soft mb-1">
            <span className="font-semibold text-gold-deep uppercase tracking-wider text-[10px]">
              {product.brand}
            </span>
            <div className="flex items-center gap-1 text-charcoal font-semibold text-xs bg-ivory px-1.5 py-0.5 rounded border border-champagne/50">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>{product.rating}</span>
              <span className="text-charcoal-soft font-normal text-[10px]">({product.reviewCount})</span>
            </div>
          </div>

          {/* Product Name */}
          <h3 className="text-sm font-semibold text-charcoal group-hover:text-gold-deep transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>
        </div>

        {/* Pricing & Add to Cart */}
        <div className="mt-3 pt-3 border-t border-champagne/50 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-bold text-charcoal tabular-nums">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-charcoal-soft/70 line-through tabular-nums">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-[10px] text-gold-deep font-semibold">
              Save ₹{(product.originalPrice - product.price).toLocaleString('en-IN')}
            </p>
          </div>

          <button
            onClick={handleAddToCartClick}
            disabled={!product.inStock}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs shrink-0 cursor-pointer ${
              isAddedAnim
                ? 'bg-gold-deep text-white'
                : 'bg-champagne-light text-gold-deep hover:bg-charcoal hover:text-white border border-gold/20'
            }`}
            aria-label="Add to cart"
          >
            {isAddedAnim ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
