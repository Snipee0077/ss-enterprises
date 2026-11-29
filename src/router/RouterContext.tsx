import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { RoutePath } from '../types';
export type { RoutePath };

export interface RouteParams {
  productId?: string;
  categorySlug?: string;
  searchQuery?: string;
  orderId?: string;
  tab?: string;
}

interface RouterContextType {
  currentPath: RoutePath;
  params: RouteParams;
  navigate: (path: RoutePath, params?: RouteParams) => void;
  goBack: (fallback?: RoutePath, fallbackParams?: RouteParams) => void;
  canGoBack: boolean;
  historyStack: Array<{ path: RoutePath; params: RouteParams }>;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const parseCurrentLocation = (): { path: RoutePath; params: RouteParams } => {
    try {
      const pathname = window.location.pathname;
      const searchParams = new URLSearchParams(window.location.search);

      const productId = searchParams.get('id') || undefined;
      const categorySlug = searchParams.get('category') || undefined;
      const searchQuery = searchParams.get('q') || undefined;
      const orderId = searchParams.get('order') || undefined;
      const tab = searchParams.get('tab') || undefined;

      // Match paths
      const validPaths: RoutePath[] = [
        '/',
        '/products',
        '/product',
        '/category',
        '/search',
        '/cart',
        '/checkout',
        '/wishlist',
        '/login',
        '/signup',
        '/account',
        '/orders',
        '/about',
        '/contact',
        '/faq',
        '/privacy-policy',
        '/terms-conditions',
        '/admin',
        '/admin/login',
      ];

      const matched = validPaths.find((p) => p === pathname) || '/';
      return {
        path: matched,
        params: { productId, categorySlug, searchQuery, orderId, tab },
      };
    } catch {
      return { path: '/', params: {} };
    }
  };

  const initialLocation = parseCurrentLocation();
  const [routeState, setRouteState] = useState<{ path: RoutePath; params: RouteParams }>(initialLocation);
  const [historyStack, setHistoryStack] = useState<Array<{ path: RoutePath; params: RouteParams }>>([initialLocation]);

  const navigate = useCallback((path: RoutePath, params: RouteParams = {}) => {
    setRouteState({ path, params });
    setHistoryStack((prev) => [...prev, { path, params }]);

    // Update browser URL query string for deep linking
    try {
      const url = new URL(window.location.origin + path);
      if (params.productId) url.searchParams.set('id', params.productId);
      if (params.categorySlug) url.searchParams.set('category', params.categorySlug);
      if (params.searchQuery) url.searchParams.set('q', params.searchQuery);
      if (params.orderId) url.searchParams.set('order', params.orderId);
      if (params.tab) url.searchParams.set('tab', params.tab);

      window.history.pushState({ path, params }, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // Fallback
    }
  }, []);

  const goBack = useCallback((fallback?: RoutePath, fallbackParams?: RouteParams) => {
    if (historyStack.length > 1) {
      // We have internal navigation history in this session
      const newStack = [...historyStack];
      newStack.pop(); // Pop current page
      const previous = newStack[newStack.length - 1];
      setHistoryStack(newStack);
      setRouteState(previous);

      try {
        const url = new URL(window.location.origin + previous.path);
        if (previous.params.productId) url.searchParams.set('id', previous.params.productId);
        if (previous.params.categorySlug) url.searchParams.set('category', previous.params.categorySlug);
        if (previous.params.searchQuery) url.searchParams.set('q', previous.params.searchQuery);
        if (previous.params.orderId) url.searchParams.set('order', previous.params.orderId);
        if (previous.params.tab) url.searchParams.set('tab', previous.params.tab);

        window.history.pushState(previous, '', url.toString());
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        // Fallback
      }
    } else if (window.history.length > 1 && document.referrer && document.referrer.includes(window.location.host)) {
      window.history.back();
    } else if (fallback) {
      navigate(fallback, fallbackParams || {});
    } else {
      // Smart fallbacks based on current path
      const current = routeState.path;
      if (current === '/product') navigate('/products');
      else if (current === '/checkout') navigate('/cart');
      else if (current === '/orders') navigate('/account');
      else if (current === '/category' || current === '/search') navigate('/products');
      else navigate('/');
    }
  }, [historyStack, navigate, routeState.path]);

  useEffect(() => {
    const handlePopState = () => {
      const loc = parseCurrentLocation();
      setRouteState(loc);
      setHistoryStack((prev) => {
        if (prev.length > 1 && prev[prev.length - 2].path === loc.path) {
          return prev.slice(0, prev.length - 1);
        }
        return [...prev, loc];
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    <RouterContext.Provider
      value={{
        currentPath: routeState.path,
        params: routeState.params,
        navigate,
        goBack,
        canGoBack: historyStack.length > 1 || routeState.path !== '/',
        historyStack,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
};

export const useRouter = () => {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return context;
};
