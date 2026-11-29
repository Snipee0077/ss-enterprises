import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Product } from '../types';
import { PRODUCTS as INITIAL_PRODUCTS } from '../data/products';
import { useNotification } from './NotificationContext';
import { apiFetch } from '../lib/api';

interface ProductContextType {
  products: Product[];
  publishedProducts: Product[];
  getProductById: (id: string) => Product | undefined;
  addProduct: (productData: Omit<Product, 'id'>) => Promise<Product>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  togglePublishProduct: (id: string) => Promise<void>;
  updateStock: (id: string, newStock: number) => Promise<void>;
  updatePrice: (id: string, price: number, originalPrice: number) => Promise<void>;
  reduceStockForOrder: (items: { productId: string; quantity: number }[]) => void;
  resetToDefaultCatalog: () => Promise<void>;
  totalProductsCount: number;
  publishedCount: number;
  totalStockUnits: number;
  outOfStockCount: number;
  lowStockCount: number;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useNotification();
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);

  useEffect(() => {
    apiFetch<{ products: Product[] }>('/api/products')
      .then((res) => {
        if (Array.isArray(res.products) && res.products.length > 0) {
          setProducts(res.products);
        }
      })
      .catch(() => {
        // Fallback to initial catalog if API unreachable
      });
  }, []);

  const publishedProducts = useMemo(() => {
    return products.filter((p) => p.status !== 'draft');
  }, [products]);

  const getProductById = (id: string) => products.find((p) => p.id === id);

  const addProduct = async (productData: Omit<Product, 'id'>): Promise<Product> => {
    const res = await apiFetch<{ product: Product }>('/api/products', {
      method: 'POST',
      useAdminToken: true,
      body: JSON.stringify(productData),
    });
    setProducts((prev) => [res.product, ...prev]);
    showToast(`Product "${res.product.name}" added successfully to catalog!`, 'success');
    return res.product;
  };

  const updateProduct = async (id: string, updates: Partial<Product>): Promise<void> => {
    const res = await apiFetch<{ product: Product }>(`/api/products/${id}`, {
      method: 'PATCH',
      useAdminToken: true,
      body: JSON.stringify(updates),
    });
    setProducts((prev) => prev.map((p) => (p.id === id ? res.product : p)));
    showToast('Product updated successfully', 'success');
  };

  const deleteProduct = async (id: string): Promise<void> => {
    const target = products.find((p) => p.id === id);
    await apiFetch(`/api/products/${id}`, {
      method: 'DELETE',
      useAdminToken: true,
    });
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (target) {
      showToast(`"${target.name}" removed from catalog`, 'info');
    }
  };

  const togglePublishProduct = async (id: string): Promise<void> => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const nextStatus = target.status === 'draft' ? 'published' : 'draft';
    const res = await apiFetch<{ product: Product }>(`/api/products/${id}`, {
      method: 'PATCH',
      useAdminToken: true,
      body: JSON.stringify({ status: nextStatus }),
    });
    setProducts((prev) => prev.map((p) => (p.id === id ? res.product : p)));
    showToast(
      `"${target.name}" is now ${nextStatus === 'published' ? 'Published Live' : 'Saved as Draft'}`,
      'info'
    );
  };

  const updateStock = async (id: string, newStock: number): Promise<void> => {
    const safeStock = Math.max(0, newStock);
    const res = await apiFetch<{ product: Product }>(`/api/products/${id}`, {
      method: 'PATCH',
      useAdminToken: true,
      body: JSON.stringify({ stockCount: safeStock, inStock: safeStock > 0 }),
    });
    setProducts((prev) => prev.map((p) => (p.id === id ? res.product : p)));
    showToast('Stock count updated', 'success');
  };

  const updatePrice = async (id: string, price: number, originalPrice: number): Promise<void> => {
    const safePrice = Math.max(1, price);
    const safeOriginal = Math.max(safePrice, originalPrice);
    const res = await apiFetch<{ product: Product }>(`/api/products/${id}`, {
      method: 'PATCH',
      useAdminToken: true,
      body: JSON.stringify({ price: safePrice, originalPrice: safeOriginal }),
    });
    setProducts((prev) => prev.map((p) => (p.id === id ? res.product : p)));
    showToast('Product pricing updated', 'success');
  };

  const reduceStockForOrder = (items: { productId: string; quantity: number }[]) => {
    setProducts((prev) =>
      prev.map((p) => {
        const orderItem = items.find((item) => item.productId === p.id);
        if (!orderItem) return p;
        const newStock = Math.max(0, p.stockCount - orderItem.quantity);
        return { ...p, stockCount: newStock, inStock: newStock > 0 };
      })
    );
  };

  const resetToDefaultCatalog = async (): Promise<void> => {
    const res = await apiFetch<{ products: Product[] }>('/api/products/reset', {
      method: 'POST',
      useAdminToken: true,
    });
    setProducts(res.products);
    showToast('Catalog reset to default SS ENTERPRISES inventory', 'info');
  };

  const totalProductsCount = products.length;
  const publishedCount = publishedProducts.length;
  const totalStockUnits = products.reduce((sum, p) => sum + (p.stockCount || 0), 0);
  const outOfStockCount = products.filter((p) => !p.inStock || p.stockCount <= 0).length;
  const lowStockCount = products.filter((p) => p.stockCount > 0 && p.stockCount <= 10).length;

  return (
    <ProductContext.Provider
      value={{
        products,
        publishedProducts,
        getProductById,
        addProduct,
        updateProduct,
        deleteProduct,
        togglePublishProduct,
        updateStock,
        updatePrice,
        reduceStockForOrder,
        resetToDefaultCatalog,
        totalProductsCount,
        publishedCount,
        totalStockUnits,
        outOfStockCount,
        lowStockCount,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
