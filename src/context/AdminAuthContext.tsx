import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNotification } from './NotificationContext';
import { apiFetch, setAdminToken } from '../lib/api';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin';
  businessName: string;
  sessionToken: string;
  loginTime: string;
}

interface AdminAuthContextType {
  adminUser: AdminUser | null;
  isAdminAuthenticated: boolean;
  adminLogin: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  adminLogout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useNotification();

  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    try {
      const saved = sessionStorage.getItem('ss_admin_session');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      if (adminUser) {
        sessionStorage.setItem('ss_admin_session', JSON.stringify(adminUser));
        setAdminToken(adminUser.sessionToken);
      } else {
        sessionStorage.removeItem('ss_admin_session');
        setAdminToken(null);
      }
    } catch {
      // ignore
    }
  }, [adminUser]);

  const adminLogin = async (email: string, pass: string) => {
    try {
      const res = await apiFetch<{ adminUser: AdminUser }>('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password: pass }),
      });
      setAdminToken(res.adminUser.sessionToken);
      setAdminUser(res.adminUser);
      showToast('Welcome, SS ENTERPRISES Administrator! Private dashboard unlocked.', 'success');
      return { success: true };
    } catch (err: any) {
      const msg = err?.message || 'Access Denied: Invalid administrator credentials.';
      showToast(msg, 'error');
      return { success: false, message: msg };
    }
  };

  const adminLogout = () => {
    setAdminToken(null);
    setAdminUser(null);
    showToast('Administrator session closed safely.', 'info');
  };

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isAdminAuthenticated: !!adminUser,
        adminLogin,
        adminLogout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
