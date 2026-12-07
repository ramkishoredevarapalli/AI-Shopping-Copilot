import { randomBytes } from 'node:crypto'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { getLocalDataDirectory } from '@/lib/local-data-dir'
import { storeProducts } from '@/lib/store-products'

let database

function getDatabase() {
  if (database) return database
  database = new DatabaseSync(path.join(getLocalDataDirectory(), 'mobilemart-orders.sqlite'))
  database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS order_requests (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_email TEXT NOT NULL COLLATE NOCASE,
      customer_name TEXT NOT NULL,
      address_json TEXT NOT NULL,
      item_subtotal INTEGER NOT NULL CHECK(item_subtotal >= 0),
      discount_amount INTEGER NOT NULL DEFAULT 0 CHECK(discount_amount >= 0),
      delivery_amount INTEGER,
      tax_amount INTEGER,
      total_amount INTEGER,
      order_status TEXT NOT NULL,
      stock_status TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      payment_method TEXT,
      idempotency_key TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(customer_email, idempotency_key)
    );
    CREATE INDEX IF NOT EXISTS idx_order_requests_email_date
      ON order_requests(customer_email, created_at DESC);
    CREATE TABLE IF NOT EXISTS order_request_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES order_requests(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      brand TEXT NOT NULL,
      product_name TEXT NOT NULL,
      image_url TEXT NOT NULL,
      variant_label TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      unit_price INTEGER NOT NULL CHECK(unit_price >= 0),
      line_total INTEGER NOT NULL CHECK(line_total >= 0)
    );
    CREATE INDEX IF NOT EXISTS idx_order_request_items_order
      ON order_request_items(order_id);
  `)
  return database
}

export function validateOrderRequest(input) {
  const errors = {}
  const fullName = typeof input?.fullName === 'string' ? input.fullName.trim() : ''
  const phone = typeof input?.phone === 'string' ? input.phone.trim() : ''
  const addressLine = typeof input?.addressLine === 'string' ? input.addressLine.trim() : ''
  const city = typeof input?.city === 'string' ? input.city.trim() : ''
  const state = typeof input?.state === 'string' ? input.state.trim() : ''
  const postalCode = typeof input?.postalCode === 'string' ? input.postalCode.trim() : ''
  const paymentMethod = typeof input?.paymentMethod === 'string' ? input.paymentMethod : ''

  if (!fullName || fullName.length > 100) errors.fullName = 'Enter your full name (up to 100 characters).'
  if (!/^\+?[0-9 ()-]{8,20}$/.test(phone) || phone.replace(/\D/g, '').length < 10) errors.phone = 'Enter a valid phone number.'
  if (!addressLine || addressLine.length > 250) errors.addressLine = 'Enter a delivery address (up to 250 characters).'
  if (!city || city.length > 100) errors.city = 'Enter your city.'
  if (!state || state.length > 100) errors.state = 'Enter your state.'
  if (!/^\d{6}$/.test(postalCode)) errors.postalCode = 'Enter a valid 6-digit PIN code.'
  if (paymentMethod !== 'CASH_ON_DELIVERY') errors.paymentMethod = 'Select Cash on Delivery.'

  const submittedItems = input?.items
  if (!Array.isArray(submittedItems) || submittedItems.length < 1 || submittedItems.length > 20) {
    errors.items = 'Your cart must contain between 1 and 20 products.'
  }

  const items = []
  if (!errors.items) {
    const seen = new Set()
    for (const entry of submittedItems) {
      const id = typeof entry?.id === 'string' ? entry.id : ''
      const quantity = Number(entry?.quantity)
      const product = storeProducts.find(candidate => candidate.id === id)
      if (!product || seen.has(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        errors.items = 'The cart contains an unavailable product or invalid quantity. Review your cart and try again.'
        break
      }
      seen.add(id)
      items.push({
        id: product.id,
        brand: product.brand,
        name: product.name,
        image: product.image,
        discountAmount: Math.max(0, (Number(product.oldPrice) || product.price) - product.price) * quantity,
        variantLabel: 'Not specified in the storefront catalog',
        quantity,
        unitPrice: product.price,
        lineTotal: product.price * quantity,
      })
    }
  }

  return {
    errors,
    value: {
      fullName,
      phone,
      paymentMethod,
      address: { fullName, phone, addressLine, city, state, postalCode },
      items,
      itemSubtotal: items.reduce((sum, item) => sum + (Number(storeProducts.find(product => product.id === item.id)?.oldPrice) || item.unitPrice) * item.quantity, 0),
      discountAmount: items.reduce((sum, item) => sum + item.discountAmount, 0),
    },
  }
}

function mapOrder(row, itemRows) {
  if (!row) return null
  return {
    id: row.id,
    orderNumber: row.order_number,
    customer: { name: row.customer_name, email: row.customer_email },
    address: JSON.parse(row.address_json),
    items: itemRows.map(item => ({
      id: item.product_id,
      brand: item.brand,
      name: item.product_name,
      image: item.image_url,
      variantLabel: item.variant_label,
      quantity: item.quantity,
      unitPrice: item.unit_price,
      lineTotal: item.line_total,
    })),
    itemSubtotal: row.item_subtotal,
    discountAmount: row.discount_amount,
    deliveryAmount: row.delivery_amount,
    taxAmount: row.tax_amount,
    totalAmount: row.total_amount,
    orderStatus: row.order_status,
    stockStatus: row.stock_status,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    createdAt: row.created_at,
    isConfirmedPurchase: row.order_status === 'CONFIRMED' && row.payment_status === 'PAID',
  }
}

function itemsFor(db, orderId) {
  return db.prepare('SELECT * FROM order_request_items WHERE order_id=? ORDER BY id').all(orderId)
}

export function createOrderRequest({ email, input, idempotencyKey }) {
  const db = getDatabase()
  const { errors, value } = validateOrderRequest(input)
  if (Object.keys(errors).length) return { errors }
  if (typeof idempotencyKey !== 'string' || !/^[a-zA-Z0-9_-]{12,100}$/.test(idempotencyKey)) {
    return { errors: { request: 'Refresh checkout and try again.' } }
  }

  const normalizedEmail = email.trim().toLowerCase()
  const prior = db.prepare('SELECT * FROM order_requests WHERE customer_email=? AND idempotency_key=?').get(normalizedEmail, idempotencyKey)
  if (prior) return { order: mapOrder(prior, itemsFor(db, prior.id)), reused: true }

  const id = randomBytes(16).toString('hex')
  const createdAt = new Date().toISOString()
  const datePart = createdAt.slice(0, 10).replaceAll('-', '')
  const orderNumber = `MM-${datePart}-${randomBytes(4).toString('hex').toUpperCase()}`

  db.exec('BEGIN IMMEDIATE')
  try {
    db.prepare(`INSERT INTO order_requests (
      id, order_number, customer_email, customer_name, address_json,
      item_subtotal, discount_amount, delivery_amount, tax_amount, total_amount,
      order_status, stock_status, payment_status, payment_method, idempotency_key, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, 'PENDING_CONFIRMATION', 'UNKNOWN', 'NOT_PAID', ?, ?, ?)`)
    .run(id, orderNumber, normalizedEmail, value.fullName, JSON.stringify(value.address), value.itemSubtotal, value.discountAmount, value.paymentMethod, idempotencyKey, createdAt)

    const insertItem = db.prepare(`INSERT INTO order_request_items (
      order_id, product_id, brand, product_name, image_url, variant_label, quantity, unit_price, line_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    for (const item of value.items) {
      insertItem.run(id, item.id, item.brand, item.name, item.image, item.variantLabel, item.quantity, item.unitPrice, item.lineTotal)
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    if (error instanceof Error && error.message.toLowerCase().includes('unique')) {
      const duplicate = db.prepare('SELECT * FROM order_requests WHERE customer_email=? AND idempotency_key=?').get(normalizedEmail, idempotencyKey)
      if (duplicate) return { order: mapOrder(duplicate, itemsFor(db, duplicate.id)), reused: true }
    }
    throw error
  }

  const created = db.prepare('SELECT * FROM order_requests WHERE id=?').get(id)
  return { order: mapOrder(created, itemsFor(db, id)), reused: false }
}

export function getOrderRequests(email) {
  const db = getDatabase()
  return db.prepare('SELECT * FROM order_requests WHERE customer_email=? ORDER BY created_at DESC').all(email.trim().toLowerCase())
    .map(row => mapOrder(row, itemsFor(db, row.id)))
}

export function getOrderRequest(email, idOrNumber) {
  const db = getDatabase()
  const row = db.prepare(`SELECT * FROM order_requests
    WHERE customer_email=? AND (id=? OR order_number=?)`).get(email.trim().toLowerCase(), idOrNumber, idOrNumber)
  return row ? mapOrder(row, itemsFor(db, row.id)) : null
}
