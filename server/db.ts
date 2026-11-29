import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { PRODUCTS as INITIAL_PRODUCTS } from '../src/data/products.ts';
import type { PaymentSettings, Product } from '../src/types/index.ts';
import { hashPassword } from './auth.ts';

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'ss-enterprises.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    avatar TEXT NOT NULL DEFAULT '',
    joined_date TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer',
    addresses_json TEXT NOT NULL DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL,
    original_price REAL NOT NULL,
    discount_percentage INTEGER NOT NULL DEFAULT 0,
    images_json TEXT NOT NULL DEFAULT '[]',
    rating REAL NOT NULL DEFAULT 4.5,
    review_count INTEGER NOT NULL DEFAULT 0,
    description TEXT NOT NULL DEFAULT '',
    features_json TEXT NOT NULL DEFAULT '[]',
    colors_json TEXT NOT NULL DEFAULT '[]',
    sizes_json TEXT,
    in_stock INTEGER NOT NULL DEFAULT 1,
    stock_count INTEGER NOT NULL DEFAULT 25,
    sku TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'published',
    is_trending INTEGER NOT NULL DEFAULT 0,
    is_best_deal INTEGER NOT NULL DEFAULT 0,
    is_featured INTEGER NOT NULL DEFAULT 0,
    delivery_days INTEGER NOT NULL DEFAULT 3,
    specifications_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    user_id TEXT,
    date TEXT NOT NULL,
    items_json TEXT NOT NULL,
    shipping_address_json TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    payment_details_json TEXT,
    subtotal REAL NOT NULL,
    discount_amount REAL NOT NULL DEFAULT 0,
    delivery_charge REAL NOT NULL DEFAULT 0,
    total_amount REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'Confirmed',
    estimated_delivery TEXT NOT NULL,
    tracking_history_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payment_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    settings_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT DEFAULT '',
    order_number TEXT DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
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
    instructions:
      'Scan using any UPI App (Google Pay, PhonePe, Paytm, BHIM, Cred) to complete payment instantly.',
    isEnabled: true,
  },
  codSettings: {
    isEnabled: true,
    maxAmount: 25000,
  },
  lastUpdated: new Date().toISOString(),
};

export function seedDatabase() {
  // 1. Seed products if empty
  const productCountRow = db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number };
  if (productCountRow.cnt === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, name, brand, category, price, original_price, discount_percentage,
        images_json, rating, review_count, description, features_json, colors_json,
        sizes_json, in_stock, stock_count, sku, status, is_trending, is_best_deal,
        is_featured, delivery_days, specifications_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (let i = 0; i < INITIAL_PRODUCTS.length; i++) {
      const p = INITIAL_PRODUCTS[i];
      const categoryPrefix = (p.category || 'gen').slice(0, 3).toUpperCase();
      const sku = p.sku || `SSE-${categoryPrefix}-${String(i + 1).padStart(3, '0')}`;
      const stockCount = typeof p.stockCount === 'number' ? p.stockCount : 25;
      insertProduct.run(
        p.id,
        p.name,
        p.brand,
        p.category,
        p.price,
        p.originalPrice,
        p.discountPercentage || 0,
        JSON.stringify(p.images || []),
        p.rating || 4.5,
        p.reviewCount || 0,
        p.description || '',
        JSON.stringify(p.features || []),
        JSON.stringify(p.colors || []),
        p.sizes ? JSON.stringify(p.sizes) : null,
        stockCount > 0 ? 1 : 0,
        stockCount,
        sku,
        p.status || 'published',
        p.isTrending ? 1 : 0,
        p.isBestDeal ? 1 : 0,
        p.isFeatured ? 1 : 0,
        p.deliveryDays || 3,
        JSON.stringify(p.specifications || {}),
        p.createdAt || new Date().toISOString()
      );
    }
  }

  // 2. Seed payment settings if missing
  const settingsRow = db.prepare('SELECT id FROM payment_settings WHERE id = 1').get();
  if (!settingsRow) {
    db.prepare('INSERT INTO payment_settings (id, settings_json, updated_at) VALUES (1, ?, ?)').run(
      JSON.stringify(DEFAULT_PAYMENT_SETTINGS),
      new Date().toISOString()
    );
  }

  // 3. Seed admin users (supports 2+ admin emails via ADMIN_EMAIL, ADMIN_EMAIL_2, or comma-separated ADMIN_EMAILS)
  const rawAdminEmails = [
    process.env.ADMIN_EMAIL || 'tareefansari1@gmail.com',
    process.env.ADMIN_EMAIL_2 || 'sheziansari78@gmail.com',
    ...(process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',') : []),
  ]
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const adminEmails = Array.from(new Set(rawAdminEmails));
  const adminPassword = process.env.ADMIN_PASSWORD || 'SSAdmin@2026';

  adminEmails.forEach((email, idx) => {
    const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (!existingAdmin) {
      db.prepare(`
        INSERT INTO users (id, name, email, password_hash, phone, avatar, joined_date, role, addresses_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `adm_ss_owner_0${idx + 1}`,
        idx === 0 ? 'S. Sharma (Business Owner)' : `SS Enterprises Co-Admin ${idx + 1}`,
        email,
        hashPassword(adminPassword),
        '+91 8285175906',
        '',
        'October 2024',
        'super_admin',
        '[]'
      );
    } else {
      db.prepare("UPDATE users SET role = 'super_admin' WHERE email = ?").run(email);
    }
  });
}

export function rowToProduct(row: Record<string, any>): Product {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    price: row.price,
    originalPrice: row.original_price,
    discountPercentage: row.discount_percentage,
    images: JSON.parse(row.images_json || '[]'),
    rating: row.rating,
    reviewCount: row.review_count,
    description: row.description,
    features: JSON.parse(row.features_json || '[]'),
    colors: JSON.parse(row.colors_json || '[]'),
    sizes: row.sizes_json ? JSON.parse(row.sizes_json) : undefined,
    inStock: Boolean(row.in_stock),
    stockCount: row.stock_count,
    sku: row.sku,
    status: row.status,
    isTrending: Boolean(row.is_trending),
    isBestDeal: Boolean(row.is_best_deal),
    isFeatured: Boolean(row.is_featured),
    deliveryDays: row.delivery_days,
    specifications: JSON.parse(row.specifications_json || '{}'),
    createdAt: row.created_at,
  };
}

seedDatabase();
