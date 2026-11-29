import React, { createContext, useContext, useState, useEffect } from 'react';
import { Address, User } from '../types';
import { useNotification } from './NotificationContext';
import { apiFetch, getUserToken, setUserToken } from '../lib/api';

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<boolean>;
  signup: (name: string, email: string, pass: string, phone?: string) => Promise<boolean>;
  logout: () => void;
  addAddress: (address: Omit<Address, 'id'>) => Promise<Address>;
  removeAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
  updateProfile: (name: string, phone: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useNotification();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const token = getUserToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    apiFetch<{ user: User }>('/api/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {
        setUserToken(null);
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, pass: string): Promise<boolean> => {
    if (!email || !pass) {
      showToast('Please enter email and password', 'error');
      return false;
    }
    try {
      const res = await apiFetch<{ token: string; user: User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password: pass }),
      });
      setUserToken(res.token);
      setUser(res.user);
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      return true;
    } catch (err: any) {
      showToast(err?.message || 'Login failed', 'error');
      return false;
    }
  };

  const signup = async (name: string, email: string, pass: string, phone?: string): Promise<boolean> => {
    if (!name || !email || !pass) {
      showToast('Please fill in required fields', 'error');
      return false;
    }
    try {
      const res = await apiFetch<{ token: string; user: User }>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password: pass,
          phone: phone?.trim() || '',
        }),
      });
      setUserToken(res.token);
      setUser(res.user);
      showToast(`Account created! Welcome to SS ENTERPRISES, ${res.user.name}.`, 'success');
      return true;
    } catch (err: any) {
      showToast(err?.message || 'Signup failed', 'error');
      return false;
    }
  };

  const logout = () => {
    setUserToken(null);
    setUser(null);
    showToast('You have been logged out safely.', 'info');
  };

  const addAddress = async (address: Omit<Address, 'id'>): Promise<Address> => {
    if (getUserToken()) {
      const res = await apiFetch<{ address: Address; addresses: Address[] }>('/api/auth/addresses', {
        method: 'POST',
        body: JSON.stringify(address),
      });
      setUser((prev) => (prev ? { ...prev, addresses: res.addresses } : prev));
      showToast('New delivery address saved', 'success');
      return res.address;
    }
    const localAddr: Address = {
      ...address,
      id: 'addr_' + Math.random().toString(36).slice(2, 10),
    };
    showToast('Delivery address applied for this order', 'success');
    return localAddr;
  };

  const removeAddress = async (id: string): Promise<void> => {
    if (!user || !getUserToken()) return;
    try {
      const res = await apiFetch<{ addresses: Address[] }>(`/api/auth/addresses/${id}`, {
        method: 'DELETE',
      });
      setUser({ ...user, addresses: res.addresses });
      showToast('Address removed', 'info');
    } catch (err: any) {
      showToast(err?.message || 'Could not remove address', 'error');
    }
  };

  const setDefaultAddress = async (id: string): Promise<void> => {
    if (!user || !getUserToken()) return;
    try {
      const res = await apiFetch<{ addresses: Address[] }>(`/api/auth/addresses/${id}/default`, {
        method: 'PATCH',
      });
      setUser({ ...user, addresses: res.addresses });
      showToast('Default delivery address updated', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Could not update default address', 'error');
    }
  };

  const updateProfile = async (name: string, phone: string): Promise<void> => {
    if (!user || !getUserToken()) return;
    try {
      const res = await apiFetch<{ user: User }>('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, phone }),
      });
      setUser(res.user);
      showToast('Profile details updated successfully', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Could not update profile', 'error');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        isLoading,
        login,
        signup,
        logout,
        addAddress,
        removeAddress,
        setDefaultAddress,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
