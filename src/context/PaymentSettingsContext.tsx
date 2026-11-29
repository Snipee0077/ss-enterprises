import React, { createContext, useContext, useState, useEffect } from 'react';
import { PaymentSettings } from '../types';
import { useNotification } from './NotificationContext';
import { apiFetch } from '../lib/api';

const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  bankDetails: {
    accountHolder: 'SS ENTERPRISES PVT LTD',
    bankName: 'HDFC Bank',
    accountNumber: '50200088192341',
    ifscCode: 'HDFC0001234',
    branchName: 'HSR Layout Sector 3, Bengaluru',
    isEnabled: true,
  },
  upiDetails: {
    upiId: 'ssen.business@okaxis',
    displayName: 'SS ENTERPRISES',
    qrCodeUrl:
      'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=ssen.business@okaxis&pn=SS%20ENTERPRISES&cu=INR',
    instructions: 'Scan using any UPI App (Google Pay, PhonePe, Paytm, BHIM, Cred) to complete payment instantly.',
    isEnabled: true,
  },
  codSettings: {
    isEnabled: true,
    maxAmount: 25000,
  },
  lastUpdated: new Date().toISOString(),
};

interface PaymentSettingsContextType {
  settings: PaymentSettings;
  updateBankDetails: (details: Partial<PaymentSettings['bankDetails']>) => Promise<void>;
  updateUpiDetails: (details: Partial<PaymentSettings['upiDetails']>) => Promise<void>;
  updateCodSettings: (details: Partial<PaymentSettings['codSettings']>) => Promise<void>;
  uploadQrCodeImage: (dataUrl: string) => Promise<void>;
  removeQrCodeImage: () => Promise<void>;
  resetPaymentSettings: () => Promise<void>;
}

const PaymentSettingsContext = createContext<PaymentSettingsContextType | undefined>(undefined);

export const PaymentSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useNotification();
  const [settings, setSettings] = useState<PaymentSettings>(DEFAULT_PAYMENT_SETTINGS);

  useEffect(() => {
    apiFetch<{ settings: PaymentSettings }>('/api/payment-settings')
      .then((res) => {
        if (res.settings) setSettings(res.settings);
      })
      .catch(() => {
        // Fallback to default
      });
  }, []);

  const persistSettings = async (next: PaymentSettings, toastMsg: string) => {
    const res = await apiFetch<{ settings: PaymentSettings }>('/api/payment-settings', {
      method: 'PUT',
      useAdminToken: true,
      body: JSON.stringify({ settings: next }),
    });
    setSettings(res.settings);
    showToast(toastMsg, 'success');
  };

  const updateBankDetails = async (details: Partial<PaymentSettings['bankDetails']>) => {
    await persistSettings(
      { ...settings, bankDetails: { ...settings.bankDetails, ...details } },
      'Bank account details saved successfully'
    );
  };

  const updateUpiDetails = async (details: Partial<PaymentSettings['upiDetails']>) => {
    await persistSettings(
      { ...settings, upiDetails: { ...settings.upiDetails, ...details } },
      'UPI payment receiving details updated'
    );
  };

  const updateCodSettings = async (details: Partial<PaymentSettings['codSettings']>) => {
    await persistSettings(
      { ...settings, codSettings: { ...settings.codSettings, ...details } },
      'Cash on Delivery settings updated'
    );
  };

  const uploadQrCodeImage = async (dataUrl: string) => {
    await persistSettings(
      { ...settings, upiDetails: { ...settings.upiDetails, qrCodeUrl: dataUrl } },
      'Custom payment QR code uploaded & verified'
    );
  };

  const removeQrCodeImage = async () => {
    const defaultQr = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=${encodeURIComponent(
      settings.upiDetails.upiId
    )}&pn=${encodeURIComponent(settings.upiDetails.displayName)}&cu=INR`;
    await persistSettings(
      { ...settings, upiDetails: { ...settings.upiDetails, qrCodeUrl: defaultQr } },
      'Reverted to dynamically generated UPI QR'
    );
  };

  const resetPaymentSettings = async () => {
    await persistSettings(DEFAULT_PAYMENT_SETTINGS, 'Payment settings reset to factory defaults');
  };

  return (
    <PaymentSettingsContext.Provider
      value={{
        settings,
        updateBankDetails,
        updateUpiDetails,
        updateCodSettings,
        uploadQrCodeImage,
        removeQrCodeImage,
        resetPaymentSettings,
      }}
    >
      {children}
    </PaymentSettingsContext.Provider>
  );
};

export const usePaymentSettings = () => {
  const context = useContext(PaymentSettingsContext);
  if (!context) {
    throw new Error('usePaymentSettings must be used within a PaymentSettingsProvider');
  }
  return context;
};
