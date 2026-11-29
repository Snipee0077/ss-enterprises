import React from 'react';
import { RouterProvider, useRouter } from './router/RouterContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProductProvider } from './context/ProductContext';
import { PaymentSettingsProvider } from './context/PaymentSettingsContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AuthProvider } from './context/AuthContext';
import { OrderProvider } from './context/OrderContext';

import { AnnouncementBar } from './components/layout/AnnouncementBar';
import { Navbar } from './components/layout/Navbar';
import { CategoryBar } from './components/layout/CategoryBar';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/ui/ToastContainer';

import { HomePage } from './pages/HomePage';
import { AllProductsPage } from './pages/AllProductsPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { CategoryPage } from './pages/CategoryPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { WishlistPage } from './pages/WishlistPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { AccountPage } from './pages/AccountPage';
import { OrdersPage } from './pages/OrdersPage';
import { AboutUsPage } from './pages/AboutUsPage';
import { ContactUsPage } from './pages/ContactUsPage';
import { FaqPage } from './pages/FaqPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsConditionsPage } from './pages/TermsConditionsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';

import { MobileBottomNav } from './components/layout/MobileBottomNav';

const AppContent: React.FC = () => {
  const { currentPath } = useRouter();
  const isAdminRoute = currentPath.startsWith('/admin');

  const renderCurrentView = () => {
    switch (currentPath) {
      case '/':
        return <HomePage />;
      case '/products':
        return <AllProductsPage />;
      case '/product':
        return <ProductDetailsPage />;
      case '/category':
        return <CategoryPage />;
      case '/search':
        return <SearchResultsPage />;
      case '/cart':
        return <CartPage />;
      case '/checkout':
        return <CheckoutPage />;
      case '/wishlist':
        return <WishlistPage />;
      case '/login':
        return <LoginPage />;
      case '/signup':
        return <SignupPage />;
      case '/account':
        return <AccountPage />;
      case '/orders':
        return <OrdersPage />;
      case '/about':
        return <AboutUsPage />;
      case '/contact':
        return <ContactUsPage />;
      case '/faq':
        return <FaqPage />;
      case '/privacy-policy':
        return <PrivacyPolicyPage />;
      case '/terms-conditions':
        return <TermsConditionsPage />;
      case '/admin':
        return <AdminDashboardPage />;
      case '/admin/login':
        return <AdminLoginPage />;
      default:
        return <HomePage />;
    }
  };

  // Dedicated full-viewport layout for Private Admin Portal
  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-ivory text-charcoal">
        {renderCurrentView()}
        <ToastContainer />
      </div>
    );
  }

  // Standard Customer Storefront Layout with Natural & Elegant palette and Mobile Navigation
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <AnnouncementBar />
      <Navbar />
      <CategoryBar />
      <main className="flex-1 pb-16 md:pb-0">
        {renderCurrentView()}
      </main>
      <Footer />
      <MobileBottomNav />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <NotificationProvider>
      <ProductProvider>
        <PaymentSettingsProvider>
          <AdminAuthProvider>
            <AuthProvider>
              <CartProvider>
                <WishlistProvider>
                  <OrderProvider>
                    <RouterProvider>
                      <AppContent />
                    </RouterProvider>
                  </OrderProvider>
                </WishlistProvider>
              </CartProvider>
            </AuthProvider>
          </AdminAuthProvider>
        </PaymentSettingsProvider>
      </ProductProvider>
    </NotificationProvider>
  );
}
