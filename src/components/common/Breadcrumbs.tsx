import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { useRouter, RouteParams } from '../../router/RouterContext';
import { RoutePath } from '../../types';

export interface BreadcrumbItem {
  label: string;
  path?: RoutePath;
  params?: RouteParams;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  showHomeIcon?: boolean;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  className = '',
  showHomeIcon = true,
}) => {
  const { navigate } = useRouter();

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center flex-wrap gap-1.5 text-xs text-charcoal-soft py-2 ${className}`}
    >
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-1 hover:text-gold-deep transition-colors py-0.5 cursor-pointer"
        title="Home"
      >
        {showHomeIcon && <Home className="w-3.5 h-3.5 text-gold-deep" />}
        <span className="font-medium">Home</span>
      </button>

      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <React.Fragment key={`${item.label}-${index}`}>
            <ChevronRight className="w-3.5 h-3.5 text-champagne shrink-0" />
            {isLast || !item.path ? (
              <span
                className="font-semibold text-charcoal max-w-[200px] sm:max-w-[320px] truncate"
                aria-current={isLast ? 'page' : undefined}
                title={item.label}
              >
                {item.label}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => navigate(item.path!, item.params)}
                className="hover:text-gold-deep transition-colors font-medium truncate max-w-[150px] sm:max-w-none cursor-pointer"
              >
                {item.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
