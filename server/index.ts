import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { hashPassword, signToken, type TokenPayload, verifyPassword, verifyToken } from './auth.ts';
import { db, DEFAULT_PAYMENT_SETTINGS, rowToProduct, seedDatabase } from './db.ts';
import { PRODUCTS as INITIAL_PRODUCTS } from '../src/data/products.ts';
import type { Address, Order, PaymentSettings, Product } from '../src/types/index.ts';

interface AuthRequest extends Request {
  auth?: TokenPayload;
}

const app = express();
const PORT = Number(process.env.API_PORT || process.env.PORT || 3001);

app.use(express.json({ limit: '5mb' }));

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (token) {
    const payload = verifyToken(token);
    if (payload) req.auth = payload;
  }
  next();
}

function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = extractToken(req);
  const payload = token ? verifyToken(token) : null;
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.auth = payload;
  next();
}

function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  const token = extractToken(req);
  const payload = token ? verifyToken(token) : null;
  if (!payload || payload.role !== 'super_admin') {
    return res.status(403).json({ error: 'Administrator access required' });
  }
  req.auth = payload;
  next();
}

function rowToUser(row: Record<string, any>) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    avatar: row.avatar || undefined,
    joinedDate: row.joined_date,
    role: row.role === 'super_admin' ? 'admin' : 'customer',
    addresses: JSON.parse(row.addresses_json || '[]') as Address[],
  };
}

function rowToOrder(row: Record<string, any>): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    date: row.date,
    items: JSON.parse(row.items_json || '[]'),
    shippingAddress: JSON.parse(row.shipping_address_json || '{}'),
    paymentMethod: row.payment_method,
    paymentDetails: row.payment_details_json ? JSON.parse(row.payment_details_json) : undefined,
    subtotal: row.subtotal,
    discountAmount: row.discount_amount,
    deliveryCharge: row.delivery_charge,
    totalAmount: row.total_amount,
    status: row.status,
    estimatedDelivery: row.estimated_delivery,
    trackingHistory: JSON.parse(row.tracking_history_json || '[]'),
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ss-enterprises-api', timestamp: new Date().toISOString() });
});

// ==================== CUSTOMER AUTH ====================

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const id = `usr_${crypto.randomBytes(6).toString('hex')}`;
  const joinedDate = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, phone, avatar, joined_date, role, addresses_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(name).trim(),
    normalizedEmail,
    hashPassword(String(password)),
    String(phone || '').trim(),
    '',
    joinedDate,
    'customer',
    '[]'
  );

  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as Record<string, any>;
  const token = signToken({ sub: id, email: normalizedEmail, role: 'customer' });
  res.status(201).json({ token, user: rowToUser(row) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail) as
    | Record<string, any>
    | undefined;
  if (!row || !verifyPassword(String(password), row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = signToken({
    sub: row.id,
    email: row.email,
    role: row.role === 'super_admin' ? 'super_admin' : 'customer',
  });
  res.json({ token, user: rowToUser(row) });
});

app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth!.sub) as
    | Record<string, any>
    | undefined;
  if (!row) return res.status(404).json({ error: 'User not found' });
  res.json({ user: rowToUser(row) });
});

app.put('/api/auth/profile', requireAuth, (req: AuthRequest, res) => {
  const { name, phone } = req.body || {};
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth!.sub) as
    | Record<string, any>
    | undefined;
  if (!row) return res.status(404).json({ error: 'User not found' });

  db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?').run(
    name !== undefined ? String(name).trim() : row.name,
    phone !== undefined ? String(phone).trim() : row.phone,
    req.auth!.sub
  );
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth!.sub) as Record<string, any>;
  res.json({ user: rowToUser(updated) });
});

app.post('/api/auth/addresses', requireAuth, (req: AuthRequest, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth!.sub) as
    | Record<string, any>
    | undefined;
  if (!row) return res.status(404).json({ error: 'User not found' });

  const addresses: Address[] = JSON.parse(row.addresses_json || '[]');
  const incoming = req.body as Omit<Address, 'id'>;
  const newAddress: Address = {
    ...incoming,
    id: `addr_${crypto.randomBytes(5).toString('hex')}`,
    isDefault: addresses.length === 0 ? true : Boolean(incoming.isDefault),
  };

  const nextAddresses = newAddress.isDefault
    ? [...addresses.map((a) => ({ ...a, isDefault: false })), newAddress]
    : [...addresses, newAddress];

  db.prepare('UPDATE users SET addresses_json = ? WHERE id = ?').run(
    JSON.stringify(nextAddresses),
    req.auth!.sub
  );
  res.status(201).json({ address: newAddress, addresses: nextAddresses });
});

app.delete('/api/auth/addresses/:id', requireAuth, (req: AuthRequest, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth!.sub) as
    | Record<string, any>
    | undefined;
  if (!row) return res.status(404).json({ error: 'User not found' });

  const addresses: Address[] = JSON.parse(row.addresses_json || '[]');
  const nextAddresses = addresses.filter((a) => a.id !== req.params.id);
  if (nextAddresses.length > 0 && !nextAddresses.some((a) => a.isDefault)) {
    nextAddresses[0].isDefault = true;
  }
  db.prepare('UPDATE users SET addresses_json = ? WHERE id = ?').run(
    JSON.stringify(nextAddresses),
    req.auth!.sub
  );
  res.json({ addresses: nextAddresses });
});

app.patch('/api/auth/addresses/:id/default', requireAuth, (req: AuthRequest, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth!.sub) as
    | Record<string, any>
    | undefined;
  if (!row) return res.status(404).json({ error: 'User not found' });

  const addresses: Address[] = JSON.parse(row.addresses_json || '[]');
  const nextAddresses = addresses.map((a) => ({ ...a, isDefault: a.id === req.params.id }));
  db.prepare('UPDATE users SET addresses_json = ? WHERE id = ?').run(
    JSON.stringify(nextAddresses),
    req.auth!.sub
  );
  res.json({ addresses: nextAddresses });
});

// ==================== ADMIN AUTH ====================

app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const row = db
    .prepare("SELECT * FROM users WHERE email = ? AND role = 'super_admin'")
    .get(normalizedEmail) as Record<string, any> | undefined;
  if (!row || !verifyPassword(String(password), row.password_hash)) {
    return res.status(401).json({ error: 'Access Denied: Invalid administrator credentials.' });
  }

  const token = signToken({ sub: row.id, email: row.email, role: 'super_admin' });
  res.json({
    adminUser: {
      id: row.id,
      name: row.name,
      email: row.email,
      role: 'super_admin',
      businessName: 'SS ENTERPRISES',
      sessionToken: token,
      loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    },
  });
});

// ==================== PRODUCTS ====================

app.get('/api/products', (_req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all() as Record<string, any>[];
  res.json({ products: rows.map(rowToProduct) });
});

app.post('/api/products', requireAdmin, (req, res) => {
  const p = req.body as Omit<Product, 'id'>;
  if (!p.name || !p.brand || !p.category || typeof p.price !== 'number') {
    return res.status(400).json({ error: 'Missing required product fields' });
  }
  const id = `prod-${Date.now()}`;
  const categoryPrefix = (p.category || 'gen').slice(0, 3).toUpperCase();
  const sku = p.sku || `SSE-${categoryPrefix}-${Math.floor(100 + Math.random() * 900)}`;
  const stockCount = typeof p.stockCount === 'number' ? p.stockCount : 25;
  const originalPrice = p.originalPrice || p.price;
  const discount =
    originalPrice > p.price ? Math.round(((originalPrice - p.price) / originalPrice) * 100) : 0;
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO products (
      id, name, brand, category, price, original_price, discount_percentage,
      images_json, rating, review_count, description, features_json, colors_json,
      sizes_json, in_stock, stock_count, sku, status, is_trending, is_best_deal,
      is_featured, delivery_days, specifications_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    p.name,
    p.brand,
    p.category,
    p.price,
    originalPrice,
    discount,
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
    createdAt
  );

  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, any>;
  res.status(201).json({ product: rowToProduct(row) });
});

app.patch('/api/products/:id', requireAdmin, (req, res) => {
  const existingRow = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as
    | Record<string, any>
    | undefined;
  if (!existingRow) return res.status(404).json({ error: 'Product not found' });

  const existing = rowToProduct(existingRow);
  const updates = req.body as Partial<Product>;
  const merged: Product = { ...existing, ...updates };
  const stockCount = typeof merged.stockCount === 'number' ? merged.stockCount : existing.stockCount;
  const inStock = stockCount > 0;
  const discountPercentage =
    merged.originalPrice > merged.price
      ? Math.round(((merged.originalPrice - merged.price) / merged.originalPrice) * 100)
      : 0;

  db.prepare(`
    UPDATE products SET
      name = ?, brand = ?, category = ?, price = ?, original_price = ?, discount_percentage = ?,
      images_json = ?, rating = ?, review_count = ?, description = ?, features_json = ?,
      colors_json = ?, sizes_json = ?, in_stock = ?, stock_count = ?, sku = ?, status = ?,
      is_trending = ?, is_best_deal = ?, is_featured = ?, delivery_days = ?, specifications_json = ?
    WHERE id = ?
  `).run(
    merged.name,
    merged.brand,
    merged.category,
    merged.price,
    merged.originalPrice,
    discountPercentage,
    JSON.stringify(merged.images || []),
    merged.rating,
    merged.reviewCount,
    merged.description,
    JSON.stringify(merged.features || []),
    JSON.stringify(merged.colors || []),
    merged.sizes ? JSON.stringify(merged.sizes) : null,
    inStock ? 1 : 0,
    stockCount,
    merged.sku || existing.sku || '',
    merged.status || 'published',
    merged.isTrending ? 1 : 0,
    merged.isBestDeal ? 1 : 0,
    merged.isFeatured ? 1 : 0,
    merged.deliveryDays,
    JSON.stringify(merged.specifications || {}),
    req.params.id
  );

  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as Record<string, any>;
  res.json({ product: rowToProduct(row) });
});

app.delete('/api/products/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

app.post('/api/products/reset', requireAdmin, (_req, res) => {
  db.prepare('DELETE FROM products').run();
  seedDatabase();
  const rows = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all() as Record<string, any>[];
  res.json({ products: rows.map(rowToProduct), total: INITIAL_PRODUCTS.length });
});

// ==================== ORDERS ====================

app.get('/api/orders', optionalAuth, (req: AuthRequest, res) => {
  if (req.auth?.role === 'super_admin') {
    const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as Record<string, any>[];
    return res.json({ orders: rows.map(rowToOrder) });
  }
  if (req.auth?.sub) {
    const rows = db
      .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
      .all(req.auth.sub) as Record<string, any>[];
    return res.json({ orders: rows.map(rowToOrder) });
  }
  res.json({ orders: [] });
});

app.post('/api/orders', optionalAuth, (req: AuthRequest, res) => {
  const { items, shippingAddress, paymentMethod, paymentDetails, subtotal, discountAmount, deliveryCharge, totalAmount } =
    req.body || {};

  if (!Array.isArray(items) || items.length === 0 || !shippingAddress || !paymentMethod) {
    return res.status(400).json({ error: 'Invalid order payload' });
  }

  const now = new Date();
  const formattedDate =
    now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ', ' +
    now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const estDate = new Date();
  estDate.setDate(estDate.getDate() + 3);
  const formattedEst = estDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const orderId = `ord_${crypto.randomBytes(6).toString('hex')}`;
  const orderNumber = `SSE-${now.getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
  const createdAt = now.toISOString();

  const trackingHistory = [
    {
      status: 'Order Confirmed',
      timestamp: formattedDate,
      location: `${shippingAddress.city || 'India'} Fulfilment Hub`,
      completed: true,
    },
    { status: 'Processing & Quality Check', timestamp: 'Pending', location: 'SS Warehouse', completed: false },
    { status: 'Shipped via Express Courier', timestamp: 'Pending', location: 'In Transit', completed: false },
    { status: 'Out for Delivery', timestamp: 'Pending', location: 'Local Delivery Hub', completed: false },
    { status: 'Delivered', timestamp: `Expected ${formattedEst}`, location: 'Recipient Address', completed: false },
  ];

  // Decrement stock in SQLite
  const updateStockStmt = db.prepare(
    'UPDATE products SET stock_count = MAX(0, stock_count - ?), in_stock = CASE WHEN MAX(0, stock_count - ?) > 0 THEN 1 ELSE 0 END WHERE id = ?'
  );
  for (const item of items) {
    if (item.productId && item.quantity > 0) {
      updateStockStmt.run(item.quantity, item.quantity, item.productId);
    }
  }

  db.prepare(`
    INSERT INTO orders (
      id, order_number, user_id, date, items_json, shipping_address_json,
      payment_method, payment_details_json, subtotal, discount_amount,
      delivery_charge, total_amount, status, estimated_delivery,
      tracking_history_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    orderId,
    orderNumber,
    req.auth?.sub || null,
    formattedDate,
    JSON.stringify(items),
    JSON.stringify(shippingAddress),
    paymentMethod,
    paymentDetails ? JSON.stringify(paymentDetails) : null,
    Number(subtotal || 0),
    Number(discountAmount || 0),
    Number(deliveryCharge || 0),
    Number(totalAmount || 0),
    'Confirmed',
    formattedEst,
    JSON.stringify(trackingHistory),
    createdAt
  );

  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, any>;
  res.status(201).json({ order: rowToOrder(row) });
});

app.patch('/api/orders/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body || {};
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as
    | Record<string, any>
    | undefined;
  if (!row) return res.status(404).json({ error: 'Order not found' });

  const order = rowToOrder(row);
  const statusMap: Record<Order['status'], number> = {
    Confirmed: 0,
    Processing: 1,
    Shipped: 2,
    'Out for Delivery': 3,
    Delivered: 4,
  };
  const targetIdx = statusMap[status as Order['status']] ?? 0;
  const nowStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const updatedHistory = order.trackingHistory.map((step, idx) => ({
    ...step,
    completed: idx <= targetIdx,
    timestamp: idx <= targetIdx && step.timestamp === 'Pending' ? `Updated at ${nowStr}` : step.timestamp,
  }));

  db.prepare('UPDATE orders SET status = ?, tracking_history_json = ? WHERE id = ?').run(
    status,
    JSON.stringify(updatedHistory),
    req.params.id
  );
  const updatedRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as Record<string, any>;
  res.json({ order: rowToOrder(updatedRow) });
});

// ==================== PAYMENT SETTINGS & RAZORPAY ====================

app.get('/api/payment-settings', (_req, res) => {
  const row = db.prepare('SELECT * FROM payment_settings WHERE id = 1').get() as
    | Record<string, any>
    | undefined;
  const settings: PaymentSettings = row ? JSON.parse(row.settings_json) : DEFAULT_PAYMENT_SETTINGS;
  res.json({ settings });
});

app.put('/api/payment-settings', requireAdmin, (req, res) => {
  const settings = req.body?.settings as PaymentSettings | undefined;
  if (!settings) return res.status(400).json({ error: 'Invalid settings payload' });
  const updated: PaymentSettings = { ...settings, lastUpdated: new Date().toISOString() };
  db.prepare('UPDATE payment_settings SET settings_json = ?, updated_at = ? WHERE id = 1').run(
    JSON.stringify(updated),
    updated.lastUpdated!
  );
  res.json({ settings: updated });
});

app.get('/api/payments/config', (_req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  res.json({
    razorpayEnabled: Boolean(keyId && keySecret),
    razorpayKeyId: keyId || null,
  });
});

app.post('/api/payments/razorpay/create-order', async (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return res.status(400).json({
      error: 'Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.',
    });
  }

  const { amountInPaise, receipt } = req.body || {};
  if (!amountInPaise || Number(amountInPaise) < 100) {
    return res.status(400).json({ error: 'Amount must be at least 100 paise (₹1)' });
  }

  try {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(Number(amountInPaise)),
        currency: 'INR',
        receipt: receipt || `rcpt_${Date.now()}`,
      }),
    });
    const data = await rzpRes.json();
    if (!rzpRes.ok) {
      return res.status(rzpRes.status).json({ error: data?.error?.description || 'Razorpay order creation failed' });
    }
    res.json({ order: data, keyId });
  } catch (err: any) {
    res.status(502).json({ error: err?.message || 'Failed to connect to Razorpay' });
  }
});

app.post('/api/payments/razorpay/verify', (req, res) => {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(400).json({ error: 'Razorpay secret not configured' });
  }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing Razorpay verification fields' });
  }
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'Invalid payment signature' });
  }
  res.json({ verified: true, paymentId: razorpay_payment_id, orderId: razorpay_order_id });
});

// ==================== INQUIRIES (CONTACT FORM) ====================

app.post('/api/inquiries', (req, res) => {
  const { name, email, phone, orderNumber, subject, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }
  const id = `inq_${crypto.randomBytes(5).toString('hex')}`;
  db.prepare(`
    INSERT INTO inquiries (id, name, email, phone, order_number, subject, message, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(name).trim(),
    String(email).trim(),
    String(phone || '').trim(),
    String(orderNumber || '').trim(),
    String(subject || 'General Inquiry').trim(),
    String(message).trim(),
    new Date().toISOString()
  );
  res.status(201).json({ id, submitted: true });
});

app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all();
  res.json({ inquiries: rows });
});

// ==================== PRODUCTION STATIC FRONTEND ====================

const distDir = path.resolve(process.cwd(), 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`SS ENTERPRISES API server running on http://localhost:${PORT}`);
});
