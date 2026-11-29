import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useRouter, RouteParams } from '../../router/RouterContext';
import { RoutePath } from '../../types';

interface BackButtonProps {
  fallback?: RoutePath;
  fallbackParams?: RouteParams;
  label?: string;
  className?: string;
  variant?: 'outline' | 'subtle' | 'ghost';
  onClick?: () => void;
}

export const BackButton: React.FC<BackButtonProps> = ({
  fallback,
  fallbackParams,
  label = 'Back',
  className = '',
  variant = 'outline',
  onClick,
}) => {
  const { goBack } = useRouter();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      goBack(fallback, fallbackParams);
    }
  };

  const variantStyles = {
    outline:
      'bg-white text-charcoal border border-champagne/50 hover:bg-champagne-light hover:border-gold/40 shadow-xs active:scale-98',
    subtle:
      'bg-champagne-light text-charcoal hover:bg-champagne/40 hover:text-gold-deep active:scale-98',
    ghost:
      'text-charcoal hover:text-gold-deep hover:bg-champagne-light/60 active:scale-98',
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${variantStyles[variant]} ${className}`}
    >
      <ArrowLeft className="w-4 h-4 text-gold-deep shrink-0 transition-transform group-hover:-translate-x-0.5" />
      <span>{label}</span>
    </button>
  );
};
